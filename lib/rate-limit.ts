/**
 * Lightweight in-memory fixed-window rate limiter.
 *
 * This guards the money-spending AI route and the NVD-backed feed against
 * bursts from a single client. State lives in process memory, so on a
 * multi-instance serverless deployment each instance keeps its own counters;
 * for strict global limits, back this with a shared store (Vercel KV, Upstash).
 * As a per-instance backstop it still meaningfully caps abuse, and it fails
 * open (never blocks a request it cannot classify).
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let lastSweep = 0;

function sweep(now: number) {
  // Amortised cleanup so the map cannot grow without bound.
  if (now - lastSweep < 60_000) {
    return;
  }
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) {
      buckets.delete(key);
    }
  }
}

export type RateLimitResult = { ok: boolean; retryAfterSec: number };

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): RateLimitResult {
  sweep(now);

  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }

  if (bucket.count >= limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }

  bucket.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

/**
 * Best-effort client identifier from proxy headers. Returns null when no
 * client address is present (typically local development), which callers
 * treat as fail-open.
 */
export function clientKey(request: Request, scope: string): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    null;

  return ip ? `${scope}:${ip}` : null;
}
