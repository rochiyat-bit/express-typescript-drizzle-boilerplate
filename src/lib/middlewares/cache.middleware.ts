import { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import Redis from 'ioredis';
import { Redis as UpstashRedis } from '@upstash/redis';

import { getRedisClient } from '../../config/redis.js';

const DEFAULT_TTL = 300; // 5 minutes

const generateCacheKey = (req: Request, prefix: string): string => {
  const queryHash = crypto.createHash('md5').update(JSON.stringify(req.query)).digest('hex');
  const userId = req.user?.userId || 'anonymous';
  return `${prefix}:user:${userId}:query:${queryHash}`;
};

export const cache = (prefix: string, ttl: number = DEFAULT_TTL) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const client = getRedisClient();

    if (!client) {
      return next(); // Cache not available, continue without caching
    }

    const key = generateCacheKey(req, prefix);

    try {
      let cached: string | null = null;

      if (client instanceof Redis) {
        cached = await client.get(key);
      } else {
        // Upstash Redis
        cached = await client.get(key);
      }

      if (cached) {
        return res.status(200).json(JSON.parse(cached));
      }

      // Store original send function
      const originalSend = res.json.bind(res);

      // Override send function to cache response
      res.json = function (body: unknown) {
        // Only cache successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const cacheData = JSON.stringify(body);

          if (client instanceof Redis) {
            client.setex(key, ttl, cacheData).catch((err) => {
              console.error('Cache set error:', err);
            });
          } else {
            // Upstash Redis
            (client as UpstashRedis).set(key, cacheData, { ex: ttl }).catch((err) => {
              console.error('Cache set error:', err);
            });
          }
        }

        return originalSend(body);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next(); // Continue without caching on error
    }
  };
};

export const invalidateCache = async (pattern: string): Promise<void> => {
  const client = getRedisClient();

  if (!client || !(client instanceof Redis)) {
    return; // Only works with local Redis
  }

  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
};
