const Redis = require('ioredis');
const Redlock = require('redlock');

const { redis: redisConfig } = require(`../../config/server/config.${process.env.kv_env}`);

const cache = new Redis(redisConfig);

const redlock = new Redlock([cache], {
  // the expected clock drift; for more details
  // see http://redis.io/topics/distlock
  driftFactor: 0.01, // multiplied by lock ttl to determine drift time

  // the max number of times Redlock will attempt
  // to lock a resource before erroring
  retryCount: 10,

  // the time in ms between attempts
  retryDelay: 200, // time in ms

  // the max time in ms randomly added to retries
  // to improve performance under high contention
  // see https://www.awsarchitectureblog.com/2015/03/backoff.html
  retryJitter: 200, // time in ms
});

module.exports = { cache, redlock };
