const messageBuckets = new Map();

export function rateLimitMessages(req, res, next) {
  const anon_id = req.anon_id; // MUST exist after auth
  const now = Date.now();

  let bucket = messageBuckets.get(anon_id);

  if (!bucket) {
    bucket = { tokens: 3, last: now };
    messageBuckets.set(anon_id, bucket);
  }

  const elapsed = now - bucket.last;
  const refill = Math.floor(elapsed / 10000); // refill 1 token every 10s

  if (refill > 0) {
    bucket.tokens = Math.min(3, bucket.tokens + refill);
    bucket.last = now;
  }

  if (bucket.tokens <= 0) {
    return res.status(429).json({ error: "rate limited" });
  }

  bucket.tokens -= 1;
  bucket.last = now;

  next();
}