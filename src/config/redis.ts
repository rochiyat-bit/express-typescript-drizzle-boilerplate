import Redis from 'ioredis';
import { Redis as UpstashRedis } from '@upstash/redis';

import { env } from './env.js';

let redisClient: Redis | UpstashRedis | null = null;

export const getRedisClient = (): Redis | UpstashRedis | null => {
  if (redisClient) return redisClient;

  try {
    // Production: Use Upstash Redis
    if (env.NODE_ENV === 'production' && env.UPSTASH_REDIS_URL && env.UPSTASH_REDIS_TOKEN) {
      redisClient = new UpstashRedis({
        url: env.UPSTASH_REDIS_URL,
        token: env.UPSTASH_REDIS_TOKEN,
      });
      console.log('✅ Upstash Redis connected');
      return redisClient;
    }

    // Development: Use local Redis
    if (env.REDIS_URL) {
      redisClient = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
          if (times > 3) return null;
          return Math.min(times * 50, 2000);
        },
      });

      redisClient.on('connect', () => {
        console.log('✅ Local Redis connected');
      });

      redisClient.on('error', (err) => {
        console.error('❌ Redis error:', err.message);
      });

      return redisClient;
    }

    console.warn('⚠️ Redis not configured - caching disabled');
    return null;
  } catch (error) {
    console.error('❌ Redis connection failed:', error);
    return null;
  }
};

export const testRedisConnection = async (): Promise<boolean> => {
  const client = getRedisClient();
  if (!client) return false;

  try {
    if (client instanceof Redis) {
      await client.ping();
    } else {
      // Upstash Redis
      await client.ping();
    }
    return true;
  } catch (error) {
    console.error('❌ Redis ping failed:', error);
    return false;
  }
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient && redisClient instanceof Redis) {
    await redisClient.quit();
    redisClient = null;
  }
};
