import { Request, Response, NextFunction } from 'express';

const cache = new Map<string, { data: any; expiry: number }>();

export const cacheMiddleware = (duration: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = req.originalUrl || req.url;
    const cachedResponse = cache.get(key);

    if (cachedResponse && cachedResponse.expiry > Date.now()) {
      return res.json(cachedResponse.data);
    }

    // Store the original json method
    const originalJson = res.json;

    // Override the json method
    res.json = function(data: any) {
      // Cache the response
      cache.set(key, {
        data,
        expiry: Date.now() + duration * 1000
      });

      // Call the original json method
      return originalJson.call(this, data);
    };

    next();
  };
};

export const clearCache = (pattern?: string) => {
  if (!pattern) {
    cache.clear();
    return;
  }

  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
};