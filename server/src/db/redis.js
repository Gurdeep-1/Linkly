import "dotenv/config";
import Redis from "ioredis";

// Redis is optional. Never queue a rate-limit increment to replay after an outage.
function connectRedis(url) {
    if (!url) return null;

    try {
        const { protocol, hostname } = new URL(url);
        if (!hostname || !["redis:", "rediss:"].includes(protocol)) {
            throw new Error("Invalid Redis address");
        }

        const client = new Redis(url, {
            enableOfflineQueue: false,
            autoResendUnfulfilledCommands: false,
            maxRetriesPerRequest: 0,
            connectTimeout: 1500,
            commandTimeout: 300,
            retryStrategy: (attempt) => Math.min(attempt * 500, 10000),
        });
        client.on("error", warnOnce);
        client.on("reconnecting", warnOnce);
        client.on("ready", () => {
            warned = false;
            console.info("Redis connected");
        });
        return client;
    } catch {
        warnOnce();
        return null;
    }
}

let warned = false;
function warnOnce() {
    if (!warned) console.warn("Redis unavailable. Using in-memory storage.");
    warned = true;
}

export const redis = connectRedis(process.env.REDIS_URL?.trim());

export async function withRedis(operation) {
    if (redis?.status !== "ready") return null;
    try {
        return await operation(redis);
    } catch {
        warnOnce();
        return null;
    }
}
