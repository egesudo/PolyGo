/**
 * Serverless Rate Limiting Middleware/Utility
 * Optimized for Supabase Edge Functions or Serverless APIs.
 * 
 * Dependencies: @upstash/ratelimit @upstash/redis (optional but recommended)
 */

// Simple in-memory fallback for local dev
const memoryStore = new Map();

/**
 * @param {string} identifier - Client IP or User ID
 * @param {number} limit - Max requests in window
 * @param {number} windowInSeconds - Time window size
 */
export const rateLimit = async (identifier, limit = 5, windowInSeconds = 60) => {
  const now = Math.floor(Date.now() / 1000);
  const key = `ratelimit:${identifier}`;

  // PRO TIP: In a real serverless env, use Upstash Redis here for shared state across functions
  // Example Upstash implementation:
  /*
  const { Ratelimit } = await import('@upstash/ratelimit');
  const { Redis } = await import('@upstash/redis');
  const ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(limit, `${windowInSeconds} s`),
  });
  return await ratelimit.limit(identifier);
  */

  // IN-MEMORY FALLBACK (Local/Shared Memory per instance)
  const entry = memoryStore.get(key) || { count: 0, reset: now + windowInSeconds };

  if (now > entry.reset) {
    entry.count = 1;
    entry.reset = now + windowInSeconds;
  } else {
    entry.count += 1;
  }

  memoryStore.set(key, entry);

  const success = entry.count <= limit;
  const remaining = Math.max(0, limit - entry.count);

  return {
    success,
    limit,
    remaining,
    reset: entry.reset,
  };
};

/**
 * Specific Guards for Common Routes
 */
export const guards = {
  login: (ip) => rateLimit(`login:${ip}`, 5, 300),    // 5 attempts per 5 mins
  signup: (ip) => rateLimit(`signup:${ip}`, 3, 3600), // 3 attempts per hour
  apiSpam: (ip) => rateLimit(`api:${ip}`, 20, 60),    // 20 requests per minute
};
