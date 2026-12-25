import Redis from "ioredis";
import ShortUrl from "../models/short_url.model.js";
import ClickEvent from "../models/click_event.model.js";

const L1_TTL_MS = 60 * 1000;
const L1_MAX_ITEMS = 1000;
const REDIS_LINK_TTL_SEC = 5 * 60;
const CLICK_QUEUE_KEY = "snapurl:click_queue";
const FLUSH_INTERVAL_MS = 5000;
const FLUSH_BATCH_SIZE = 200;

const POP_BATCH_LUA = `
local items = redis.call('LRANGE', KEYS[1], 0, tonumber(ARGV[1]) - 1)
if #items > 0 then
  redis.call('LTRIM', KEYS[1], tonumber(ARGV[1]), -1)
end
return items
`;

// Local L1 fallback cache when REDIS_URL is unset or Redis is temporarily down.
const l1Cache = new Map();

let redisClient = null;
let flushTimer = null;
let isFlushing = false;

function getL1(slug) {
  const entry = l1Cache.get(slug);
  if (!entry) return null;
  if (Date.now() > entry.expiresAtMs) {
    l1Cache.delete(slug);
    return null;
  }
  return entry.data;
}

function setL1(slug, data) {
  if (!slug || !data) return;
  if (l1Cache.size >= L1_MAX_ITEMS) {
    const oldestKey = l1Cache.keys().next().value;
    if (oldestKey) l1Cache.delete(oldestKey);
  }
  l1Cache.set(slug, { data, expiresAtMs: Date.now() + L1_TTL_MS });
}

function serializeLink(doc) {
  return {
    _id: String(doc._id),
    userId: doc.userId ? String(doc.userId) : null,
    originalUrl: doc.originalUrl,
    shortId: doc.shortId,
    customAlias: doc.customAlias || null,
    isActive: Boolean(doc.isActive),
    isDeleted: Boolean(doc.isDeleted),
    expiresAt: doc.expiresAt || null,
    maxClicks: doc.maxClicks || null,
    hasPassword: Boolean(doc.password || doc.hasPassword),
  };
}

export function isRedisReady() {
  return Boolean(redisClient && redisClient.status === "ready");
}

export function getRedisStatus() {
  if (!process.env.REDIS_URL) return "disabled";
  if (!redisClient) return "disconnected";
  return redisClient.status;
}

export function initRedis() {
  const url = (process.env.REDIS_URL || "").trim();
  if (!url) return null;
  if (redisClient) return redisClient;

  redisClient = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    lazyConnect: false,
    ...(url.startsWith("rediss://") ? { tls: {} } : {}),
  });

  redisClient.on("ready", () => {
    console.log("Redis connected for cache and click queue");
  });

  redisClient.on("error", (err) => {
    console.warn("Redis error (falling back cleanly):", err.message);
  });

  return redisClient;
}

export async function getCachedRedirect(slug) {
  if (!slug) return null;
  const local = getL1(slug);
  if (local) return local;

  if (!isRedisReady()) return null;

  try {
    const raw = await redisClient.get(`snapurl:link:${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    setL1(slug, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function setCachedRedirect(slug, doc) {
  if (!slug || !doc || doc.maxClicks) return;
  const payload = serializeLink(doc);
  setL1(slug, payload);

  if (!isRedisReady()) return;

  try {
    await redisClient.set(
      `snapurl:link:${slug}`,
      JSON.stringify(payload),
      "EX",
      REDIS_LINK_TTL_SEC,
    );
  } catch {
    // Non-fatal: L1 cache still holds the entry
  }
}

export async function invalidateCachedRedirect(doc) {
  if (!doc) return;
  const keys = [];
  if (doc.shortId) {
    l1Cache.delete(doc.shortId);
    keys.push(`snapurl:link:${doc.shortId}`);
  }
  if (doc.customAlias) {
    l1Cache.delete(doc.customAlias);
    keys.push(`snapurl:link:${doc.customAlias}`);
  }

  if (keys.length > 0 && isRedisReady()) {
    try {
      await redisClient.del(...keys);
    } catch {
      // Non-fatal
    }
  }
}

export async function enqueueClickEvent(clickEventDoc) {
  if (!isRedisReady()) return false;

  try {
    const len = await redisClient.rpush(
      CLICK_QUEUE_KEY,
      JSON.stringify(clickEventDoc),
    );
    if (len >= FLUSH_BATCH_SIZE) {
      flushClickQueue().catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

export async function flushClickQueue() {
  if (!isRedisReady() || isFlushing) return 0;
  isFlushing = true;

  try {
    const rawItems = await redisClient.eval(
      POP_BATCH_LUA,
      1,
      CLICK_QUEUE_KEY,
      FLUSH_BATCH_SIZE,
    );

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return 0;
    }

    const events = [];
    const countsByShortUrlId = new Map();

    for (const raw of rawItems) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed?.shortUrlId) continue;
        events.push(parsed);
        countsByShortUrlId.set(
          parsed.shortUrlId,
          (countsByShortUrlId.get(parsed.shortUrlId) || 0) + 1,
        );
      } catch {
        // Skip malformed item
      }
    }

    if (events.length === 0) return 0;

    try {
      await ClickEvent.insertMany(events, { ordered: false });

      const bulkOps = Array.from(countsByShortUrlId.entries()).map(
        ([shortUrlId, count]) => ({
          updateOne: {
            filter: { _id: shortUrlId },
            update: { $inc: { clicks: count } },
          },
        }),
      );

      if (bulkOps.length > 0) {
        await ShortUrl.bulkWrite(bulkOps, { ordered: false });
      }

      return events.length;
    } catch (dbErr) {
      // Re-queue popped events if DB write fails so clicks aren't lost
      console.warn("Click queue flush failed, re-queueing:", dbErr.message);
      await redisClient.lpush(CLICK_QUEUE_KEY, ...rawItems.reverse()).catch(() => {});
      return 0;
    }
  } finally {
    isFlushing = false;
  }
}

export function startClickQueueWorker() {
  if (!process.env.REDIS_URL) return;
  initRedis();
  if (flushTimer) return;

  flushTimer = setInterval(() => {
    flushClickQueue().catch(() => {});
  }, FLUSH_INTERVAL_MS);

  if (typeof flushTimer.unref === "function") {
    flushTimer.unref();
  }
}

export async function stopClickQueueWorker() {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  await flushClickQueue().catch(() => {});
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      redisClient.disconnect();
    }
    redisClient = null;
  }
}
