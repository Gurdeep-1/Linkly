import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";

// Never use the developer's Redis or Web Risk credentials for tests.
process.env.REDIS_URL = process.env.TEST_REDIS_URL || "";
process.env.WEB_RISK_API_KEY = "test-only";
const { redis } = await import("../src/db/redis.js");
const { createRateLimitStore } = await import("../src/middleware/rateLimitStore.js");
const { checkUrlWithWebRisk } = await import("../src/services/webRisk.service.js");

before(async () => {
    if (!process.env.TEST_REDIS_URL) return;
    assert.ok(redis, "Invalid TEST_REDIS_URL");
    if (redis.status !== "ready") {
        await once(redis, "ready", { signal: AbortSignal.timeout(5000) });
    }
});
after(() => redis?.disconnect());

const destination = () => "https://example.com/" + randomUUID();
const cacheKey = (url) =>
    "linkly:webrisk:v1:" + createHash("sha256").update(url).digest("hex");

test("cache safe and unsafe results, but never skip the API key check", async (t) => {
    const safe = destination();
    const unsafe = destination();
    const fetch = t.mock.method(globalThis, "fetch", async (url) =>
        Response.json(new URL(url).searchParams.get("uri") === safe
            ? {} : { threat: { threatTypes: ["MALWARE"] } })
    );
    for (const url of [safe, unsafe, safe, unsafe]) {
        assert.equal((await checkUrlWithWebRisk(url)).isThreat, url === unsafe);
    }
    assert.equal(fetch.mock.callCount(), 2);
    process.env.WEB_RISK_API_KEY = "";
    t.after(() => { process.env.WEB_RISK_API_KEY = "test-only"; });
    await assert.rejects(checkUrlWithWebRisk(safe), { statusCode: 503 });
});

test("a failed lookup cannot turn into a cached safe verdict", async (t) => {
    const url = destination();
    const fetch = t.mock.method(globalThis, "fetch", async () => {
        throw new Error("offline");
    });
    await assert.rejects(checkUrlWithWebRisk(url), { statusCode: 503 });
    await assert.rejects(checkUrlWithWebRisk(url), { statusCode: 503 });
    assert.equal(fetch.mock.callCount(), 2);
});

test("rate limits keep separate fixed windows for each scope", async (t) => {
    const key = randomUUID();
    const first = createRateLimitStore("test-create");
    const second = createRateLimitStore("test-report");
    for (const store of [first, second]) {
        store.init({ windowMs: 60000 });
        t.after(() => store.shutdown());
    }
    const start = await first.increment(key);
    const next = await first.increment(key);
    assert.equal(start.totalHits, 1);
    assert.equal(next.totalHits, 2);
    assert.ok(Math.abs(start.resetTime - next.resetTime) < 1000);
    assert.equal((await second.increment(key)).totalHits, 1);
    await first.decrement(key);
    assert.equal((await first.increment(key)).totalHits, 2);
    await first.resetKey(key);
    assert.equal((await first.increment(key)).totalHits, 1);
});

test("Redis shares verdicts without storing the URL or extending expiry",
    { skip: !redis }, async (t) => {
        const { checkUrlWithWebRisk: otherWorker } =
            await import("../src/services/webRisk.service.js?other");
        const url = destination();
        const expireTime = new Date(Date.now() + 30000).toISOString();
        const fetch = t.mock.method(globalThis, "fetch", async () =>
            Response.json({ threat: { threatTypes: ["MALWARE"], expireTime } })
        );
        await checkUrlWithWebRisk(url);
        const key = cacheKey(url);
        const value = await redis.get(key);
        assert.ok(value && !value.includes(url));
        const ttl = await redis.pttl(key);
        assert.ok(ttl > 0 && ttl <= 30000);
        assert.equal((await otherWorker(url)).isThreat, true);
        assert.equal(fetch.mock.callCount(), 1);
    });

test("unusable Redis entries still require a safety check", { skip: !redis }, async (t) => {
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
    for (const value of ["bad json", "{}", '{"threatTypes":[],"expiresAt":1}']) {
        const url = destination();
        await redis.set(cacheKey(url), value, "EX", 30);
        await checkUrlWithWebRisk(url);
    }
    assert.equal(fetch.mock.callCount(), 3);
});

test("concurrent workers share an atomic counter with an expiry", { skip: !redis }, async (t) => {
    const key = randomUUID();
    const stores = [createRateLimitStore("test"), createRateLimitStore("test")];
    for (const store of stores) {
        store.init({ windowMs: 60000 });
        t.after(() => store.shutdown());
    }
    const hits = await Promise.all(
        Array.from({ length: 20 }, (_, i) => stores[i % 2].increment(key))
    );
    assert.deepEqual(hits.map(h => h.totalHits).sort((a, b) => a - b),
        Array.from({ length: 20 }, (_, i) => i + 1));
    assert.ok(await redis.pttl("linkly:limit:test:" + key) > 0);
});

test("a late worker follows the shared expiry", { skip: !redis }, async (t) => {
    const key = randomUUID();
    const store = createRateLimitStore("test");
    store.init({ windowMs: 60000 });
    t.after(() => store.shutdown());
    await redis.set("linkly:limit:test:" + key, "3", "PX", 500);
    assert.equal((await store.increment(key)).totalHits, 4);
    await delay(600);
    assert.equal((await store.increment(key)).totalHits, 1);
});

test("rate counts survive an interrupted command and recovery", { skip: !redis }, async (t) => {
    const key = randomUUID();
    const store = createRateLimitStore("test");
    store.init({ windowMs: 60000 });
    t.after(() => store.shutdown());
    assert.equal((await store.increment(key)).totalHits, 1);
    const failure = t.mock.method(redis, "eval", async () => {
        throw new Error("offline");
    });
    assert.equal((await store.increment(key)).totalHits, 2);
    failure.mock.restore();
    assert.equal((await store.increment(key)).totalHits, 3);
    assert.equal(await redis.get("linkly:limit:test:" + key), "3");
});
