-- KEYS[1] = bucket key
-- ARGV[1] = capacity (number)
-- ARGV[2] = refill_ms (number)
-- ARGV[3] = now_ms (number)
-- ARGV[4] = ttl_ms (number)

local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_ms = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local ttl_ms = tonumber(ARGV[4])

local vals = redis.call('HMGET', key, 'tokens', 'last')
local tokens = vals[1]
local last = vals[2]

if not tokens or tokens == false then
  tokens = capacity
  last = now
else
  tokens = tonumber(tokens)
  last = tonumber(last)
end

local elapsed = now - last
local refill = 0
if elapsed >= refill_ms then
  refill = math.floor(elapsed / refill_ms)
  tokens = math.min(capacity, tokens + refill)
  last = last + refill * refill_ms
end

if tokens <= 0 then
  redis.call('HMSET', key, 'tokens', tokens, 'last', last)
  redis.call('PEXPIRE', key, ttl_ms)
  return {0, tostring(tokens)}
else
  tokens = tokens - 1
  last = now
  redis.call('HMSET', key, 'tokens', tokens, 'last', last)
  redis.call('PEXPIRE', key, ttl_ms)
  return {1, tostring(tokens)}
end
