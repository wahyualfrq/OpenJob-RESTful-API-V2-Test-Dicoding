const client = require('../config/redis');

const cacheMiddleware = (keyGenerator) => {
  return async (req, res, next) => {
    const key = typeof keyGenerator === 'function' ? keyGenerator(req) : keyGenerator;
    try {
      const cachedData = await client.get(key);
      if (cachedData) {
        res.setHeader('X-Data-Source', 'cache');
        return res.status(200).json(JSON.parse(cachedData));
      }
      
      // Override res.json to cache the response
      const originalJson = res.json;
      res.json = function(body) {
        // Only cache successful GET responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          client.setEx(key, 3600, JSON.stringify(body)).catch(err => console.error('Redis cache error:', err));
        }
        return originalJson.call(this, body);
      };
      
      res.setHeader('X-Data-Source', 'database');
      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

const invalidateCache = async (keyPattern) => {
  try {
    const keys = await client.keys(keyPattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
};

module.exports = { cacheMiddleware, invalidateCache };
