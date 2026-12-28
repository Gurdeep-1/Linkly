
const WEB_RISK_API_URL = "https://webrisk.googleapis.com/v1/uris:search";

const THREAT_TYPES = [
    "MALWARE",
    "SOCIAL_ENGINEERING",
];

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

const cache = new Map();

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

    // Return cached result if still valid
    const cachedResult = cache.get(url);

    if (cachedResult && cachedResult.expiresAt > Date.now()) {
        return cachedResult.data;
    }

    // Remove expired cache entry
    cache.delete(url);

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

    // Handle unsuccessful API responses
    // Handle unsuccessful API responses
if (!response.ok) {
    const errorDetails = await response.text();

    console.error("Google Web Risk API error:", {
        status: response.status,
        response: errorDetails,
    });

    throw new WebRiskError(
        "Unable to verify URL safety right now"
    );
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

    // Store valid results in cache
    if (expiresAt > Date.now()) {
        // Keep cache size limited
        if (cache.size >= MAX_CACHE_ENTRIES) {
            const oldestKey = cache.keys().next().value;

            if (oldestKey !== undefined) {
                cache.delete(oldestKey);
            }
        }

        cache.set(url, {
            data,
            expiresAt,
        });
    }

    return data;
};