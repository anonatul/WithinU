import redis from "../config/redis.js";
const MESSAGE_CAPACITY = 3;
const MESSAGE_REFILL_MS = 10_000;
const MESSAGE_TTL_MS = Number(process.env.MESSAGE_BUCKET_TTL_MS || 60 * 60 * 1000);

export async function rateLimitMessages(req, res, next) {
    try {
        const anonId = req.anon_id;
        const cacheKey = `bucket:msg:${anonId}`;
        const now = Date.now();

        const result = await redis.consumeToken(
            cacheKey,
            MESSAGE_CAPACITY,
            MESSAGE_REFILL_MS,
            now,
            MESSAGE_TTL_MS
        );

        const allowed = Number(result[0]);

        if (allowed === 1) {
            return next();
        } else {
            return res.status(429).json({ error: 'too many requests' });
        }

    } catch (error) {
        console.error('rateLimitMessages error', error);
        return next();
    }
}