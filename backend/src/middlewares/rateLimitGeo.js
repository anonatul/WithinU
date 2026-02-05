const geoBuckets = new Map();

export function rateLimitGeo(req, res, next) {
    const deviceId = req.body.device_id || req.ip; // fallback
    const now = Date.now(); 

    let bucket = geoBuckets.get(deviceId);

    if (!bucket) {
        bucket = { tokens: 3, last: now }; 
        geoBuckets.set(deviceId, bucket);
    }

    const elapsed = now - bucket.last; 
    const refill = Math.floor(elapsed / 10000); // 1 token per 10 sec

    if (refill > 0) {
        bucket.tokens = Math.min(3, bucket.tokens + refill);
        bucket.last = now;
    }

    if (bucket.tokens <= 0) {
        return res.status(429).json({ error: "too many geo requests" });
    }

    bucket.tokens -= 1;
    bucket.last = now;

    next();
};