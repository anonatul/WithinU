import Redis from "ioredis";
import fs from "fs";
import path from "path";

const redis = new Redis(process.env.REDIS_URL);

const lua = fs.readFileSync(path.resolve('./src/redis/redis_token_bucket.lua'), 'utf8');

redis.defineCommand("consumeToken", {
    numberOfKeys: 1,
    lua
});

export default redis;