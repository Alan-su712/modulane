const windowMs = 60_000;
const maxRequestsPerWindow = 5;
const maxTrackedClients = 1_000;

type RateLimitBucket = { count: number; resetAt: number };

export type AdvisorRateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

const buckets = new Map<string, RateLimitBucket>();

function removeExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkAdvisorRateLimit(identifier: string, now = Date.now()): AdvisorRateLimitResult {
  removeExpiredBuckets(now);
  const current = buckets.get(identifier);

  if (!current) {
    if (buckets.size >= maxTrackedClients) {
      const oldestKey = buckets.keys().next().value;
      if (typeof oldestKey === "string") buckets.delete(oldestKey);
    }
    buckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequestsPerWindow - 1, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequestsPerWindow) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)),
    };
  }

  current.count += 1;
  return { allowed: true, remaining: maxRequestsPerWindow - current.count, retryAfterSeconds: 0 };
}

export function resetAdvisorRateLimit() {
  buckets.clear();
}
