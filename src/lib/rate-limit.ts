// Tiny in-memory fixed-window limiter for the public POST endpoints (orders, contact).
// Per-instance on purpose: enough to stop accidental double submits and casual spam
// without adding Redis to a small shop deployment.

type Bucket = { count: number; resetAt: number };

const globalStore = globalThis as unknown as { __sbRateBuckets?: Map<string, Bucket> };
const buckets: Map<string, Bucket> = (globalStore.__sbRateBuckets ??= new Map());

const PRUNE_THRESHOLD = 2000;

function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

/** Counts one hit for `key` in the current window. */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  if (buckets.size > PRUNE_THRESHOLD) prune(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }
  existing.count += 1;
  if (existing.count <= limit) return { ok: true, retryAfterSeconds: 0 };
  return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
}

/** Client address behind the preview proxy / a typical reverse proxy. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "local"
  );
}
