# Serverless Rate Limiting Guide

For serverless environments, static variables (in-memory) are unreliable because serverless functions are "stateless" and reset frequently. You should use **Upstash Redis** to maintain rate limit counts across all function calls globally.

## 1. Setup Upstash
1. Register at [Upstash](https://upstash.com/).
2. Create a Redis database.
3. Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## 2. Supabase Edge Function Integration
Create a new function: `supabase functions new auth-limiter`.

```javascript
// supabase/functions/auth-limiter/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { Ratelimit } from "https://cdn.skypack.dev/@upstash/ratelimit"
import { Redis } from "https://cdn.skypack.dev/@upstash/redis"

const redis = new Redis({
  url: Deno.env.get('UPSTASH_REDIS_REST_URL')!,
  token: Deno.env.get('UPSTASH_REDIS_REST_TOKEN')!,
})

const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(5, "60 s"), // 5 requests per 60s
})

serve(async (req) => {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { success, limit, reset, remaining } = await ratelimit.limit(ip)

  if (!success) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { "Content-Type": "application/json" }
    })
  }

  // Proceed to login/signup logic...
  return new Response(JSON.stringify({ message: "Success" }), { status: 200 })
})
```

## 3. Protecting User Signups
Since Supabase manages Auth automatically, you can also set rate limits directly in the **Supabase Dashboard**:
1. Go to **Authentication** > **Settings**.
2. Scroll to **Rate Limits**.
3. Adjust "Max Sign In attempts" and "Time window" according to your needs.

## 4. Why Upstash?
- **HTTP Based**: No persistent TCP connections needed (fast in serverless).
- **Global**: Limits are enforced across all regions simultaneously.
- **Easy**: `@upstash/ratelimit` handles the complex algorithms (sliding window) for you.
