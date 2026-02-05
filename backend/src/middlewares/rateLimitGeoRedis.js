import redis from "../config/redis.js";
const GEO_CAPACITY = 3;
const GEO_REFILL_MS = 10_000;
const GEO_TTL_MS = Number(process.env.GEO_BUCKET_TTL_MS || 60 * 60 * 1000);

export async function rateLimitGeo(req, res, next) {
    try {
        // const deviceId = req.body.device_id || req.ip;
        const deviceId = "anon-pc";
        const cacheKey = `bucket:geo:${deviceId}`;
        const now = Date.now();

        const result = await redis.consumeToken(
            cacheKey,
            GEO_CAPACITY,
            GEO_REFILL_MS,
            now,
            GEO_TTL_MS
        );

        const allowed = Number(result[0]);

        if (allowed === 1) {
            return next();
        } else {
            return res.status(429).json({ error: 'too many geo requests' });
        }

    } catch (error) {
        console.error('rateLimitGeo error', error);
        return next();
    }
}