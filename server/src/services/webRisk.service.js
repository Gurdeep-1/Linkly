import { createHash } from "node:crypto";
import { z } from "zod";
import { withRedis } from "../db/redis.js";

const WEB_RISK_API_URL = "https://webrisk.googleapis.com/v1/uris:search";

const THREAT_TYPES = [
    "MALWARE",
    "SOCIAL_ENGINEERING",
];

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

const cache = new Map();
const cachedVerdict = z.object({
    expiresAt: z.number().int(),
    threatTypes: z.array(z.string()),
});

function remember(key, data, expiresAt) {
    if (cache.size >= MAX_CACHE_ENTRIES) {
        cache.delete(cache.keys().next().value);
    }
    cache.set(key, { data, expiresAt });
}

async function readVerdict(key) {
    const local = cache.get(key);
    if (local && local.expiresAt > Date.now()) return local.data;
    cache.delete(key);

    const raw = await withRedis((client) => client.get(key));
    if (!raw) return null;

    // A malformed or expired entry is a cache miss, never a safety verdict.
    let entry;
    try {
        entry = cachedVerdict.parse(JSON.parse(raw));
    } catch {
        return null;
    }
    const { expiresAt, threatTypes } = entry;
    const now = Date.now();
    if (expiresAt <= now || expiresAt > now + CACHE_TTL_MS) return null;

    const data = { isThreat: threatTypes.length > 0, threatTypes };
    remember(key, data, expiresAt);
    return data;
}

// Custom error for Google Web Risk failures
class WebRiskError extends Error {
    constructor(message) {
        super(message);
        this.name = "WebRiskError";
        this.statusCode = 503;
    }
}

export const checkUrlWithWebRisk = async (url) => {
    const apiKey = process.env.WEB_RISK_API_KEY;

    // Ensure API key is configured
    if (!apiKey) {
        throw new WebRiskError("Web Risk API is not configured");
    }

    // Keep destination URLs and their query parameters out of Redis.
    const key = "linkly:webrisk:v1:" + createHash("sha256").update(url).digest("hex");
    const cached = await readVerdict(key);
    if (cached) return cached;

    // Prepare Google Web Risk API parameters
    const params = new URLSearchParams();

    params.set("key", apiKey);
    params.set("uri", url);

    THREAT_TYPES.forEach((type) => {
        params.append("threatTypes", type);
    });

    let response;

    // Call Google Web Risk API
    try {
        response = await fetch(
            `${WEB_RISK_API_URL}?${params.toString()}`,
            {
                method: "GET",
                signal: AbortSignal.timeout(5000),
            }
        );
    } catch {
        throw new WebRiskError(
            "Web Risk service is temporarily unavailable"
        );
    }

    if (!response.ok) {
        console.error("Google Web Risk API error:", response.status);
        throw new WebRiskError("Unable to verify URL safety right now");
    }
    let result;

    // Parse Google API response
    try {
        result = await response.json();
    } catch {
        throw new WebRiskError(
            "Invalid response from Web Risk service"
        );
    }

    // Extract detected threat types
    const threatTypes = result.threat?.threatTypes ?? [];

    const data = {
        isThreat: threatTypes.length > 0,
        threatTypes,
    };

    // Use Google's expiry time for threats.
    // Use a five-minute cache for safe URLs.
    const googleExpiry = result.threat?.expireTime
        ? new Date(result.threat.expireTime).getTime()
        : Date.now() + CACHE_TTL_MS;

    const expiresAt = Math.min(
        googleExpiry,
        Date.now() + CACHE_TTL_MS
    );

    // Preserve Google's earlier expiry even when another server reads the result.
    if (expiresAt > Date.now()) {
        remember(key, data, expiresAt);
        await withRedis((client) =>
            client.set(key, JSON.stringify({ threatTypes, expiresAt }), "PXAT", expiresAt)
        );
    }

    return data;
};
