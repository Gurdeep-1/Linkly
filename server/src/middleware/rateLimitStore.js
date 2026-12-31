import { MemoryStore } from "express-rate-limit";
import { redis, withRedis } from "../db/redis.js";

// Count atomically. Keep the higher local count after an outage, but never
// extend a running window. Both arguments are from this API's local snapshot.
const increment = `
    local hits = redis.call("INCR", KEYS[1])
    local ttl = redis.call("PTTL", KEYS[1])
    if ttl < 0 then
        ttl = tonumber(ARGV[2])
        redis.call("PEXPIRE", KEYS[1], ttl)
    end
    if hits < tonumber(ARGV[1]) then
        hits = tonumber(ARGV[1])
        redis.call("SET", KEYS[1], hits, "KEEPTTL")
    end
    return {hits, ttl}
`;

const decrement = `
    if tonumber(redis.call("GET", KEYS[1]) or "0") > 0 then
        return redis.call("DECR", KEYS[1])
    end
`;

class SharedStore {
    constructor(scope) {
        this.prefix = `linkly:limit:${scope}:`;
        this.local = new Map();
    }

    init({ windowMs }) {
        this.windowMs = windowMs;
        this.cleanup = setInterval(() => {
            const now = Date.now();
            for (const [key, entry] of this.local) {
                if (entry.expiresAt <= now) this.local.delete(key);
            }
        }, windowMs);
        this.cleanup.unref();
    }

    async increment(key) {
        const now = Date.now();
        let entry = this.local.get(key);
        if (!entry || entry.expiresAt <= now) {
            entry = { hits: 0, expiresAt: now + this.windowMs };
            this.local.set(key, entry);
        }
        const hits = ++entry.hits;
        const shared = await withRedis((client) =>
            client.eval(increment, 1, this.prefix + key, hits, entry.expiresAt - now)
        );
        if (!shared) return { totalHits: hits, resetTime: new Date(entry.expiresAt) };

        // Workers may first see the same IP at different times. Mirror the
        // shared expiry so a later worker doesn't keep an old window alive.
        const [totalHits, ttl] = shared;
        entry.hits = Math.max(entry.hits, totalHits);
        entry.expiresAt = now + ttl;
        return { totalHits, resetTime: new Date(entry.expiresAt) };
    }

    async decrement(key) {
        const entry = this.local.get(key);
        if (entry?.hits > 0) entry.hits--;
        await withRedis((client) => client.eval(decrement, 1, this.prefix + key));
    }

    async resetKey(key) {
        this.local.delete(key);
        await withRedis((client) => client.del(this.prefix + key));
    }

    shutdown() {
        clearInterval(this.cleanup);
        this.local.clear();
    }
}

export function createRateLimitStore(scope) {
    return redis ? new SharedStore(scope) : new MemoryStore();
}
