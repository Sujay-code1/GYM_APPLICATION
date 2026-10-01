import redis from 'redis';

/**
 * Redis Service for caching and session management
 * Handles connection pooling, error management, and cache operations
 */

let client;

export async function initRedis() {
  try {
    client = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        reconnectStrategy: (retries) => Math.min(retries * 50, 500),
      },
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB) || 0,
    });

    client.on('error', (err) => console.error('Redis Client Error:', err));
    client.on('connect', () => console.log('✅ Redis connected'));
    client.on('reconnecting', () => console.log('🔄 Redis reconnecting...'));

    await client.connect();
    return client;
  } catch (error) {
    console.error('❌ Failed to connect to Redis:', error.message);
    // Continue without Redis if connection fails (graceful degradation)
    client = null;
    return null;
  }
}

/**
 * Get value from cache
 * @param {string} key - Cache key
 * @returns {Promise<any>}
 */
export async function getCache(key) {
  try {
    if (!client) return null;
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Cache get error for key ${key}:`, error);
    return null;
  }
}

/**
 * Set value in cache with TTL (Time To Live)
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} ttl - Time to live in seconds (default: 3600 = 1 hour)
 */
export async function setCache(key, value, ttl = 3600) {
  try {
    if (!client) return false;
    await client.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Cache set error for key ${key}:`, error);
    return false;
  }
}

/**
 * Delete cache key
 * @param {string} key - Cache key
 */
export async function deleteCache(key) {
  try {
    if (!client) return false;
    await client.del(key);
    return true;
  } catch (error) {
    console.error(`Cache delete error for key ${key}:`, error);
    return false;
  }
}

/**
 * Clear cache keys matching pattern
 * @param {string} pattern - Key pattern (e.g., 'members:*')
 */
export async function clearCachePattern(pattern) {
  try {
    if (!client) return false;
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
    return true;
  } catch (error) {
    console.error(`Cache pattern clear error for ${pattern}:`, error);
    return false;
  }
}

/**
 * Store session data with TTL
 * @param {string} sessionId - Session ID
 * @param {object} data - Session data
 * @param {number} ttl - Time to live in seconds (default: 86400 = 24 hours)
 */
export async function setSession(sessionId, data, ttl = 86400) {
  try {
    if (!client) return false;
    await client.setEx(`session:${sessionId}`, ttl, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Session set error:`, error);
    return false;
  }
}

/**
 * Retrieve session data
 * @param {string} sessionId - Session ID
 */
export async function getSession(sessionId) {
  try {
    if (!client) return null;
    const value = await client.get(`session:${sessionId}`);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Session get error:`, error);
    return null;
  }
}

/**
 * Delete session
 * @param {string} sessionId - Session ID
 */
export async function deleteSession(sessionId) {
  try {
    if (!client) return false;
    await client.del(`session:${sessionId}`);
    return true;
  } catch (error) {
    console.error(`Session delete error:`, error);
    return false;
  }
}

/**
 * Check Redis connection status
 */
export function isRedisConnected() {
  return client && client.isOpen;
}

/**
 * Graceful shutdown
 */
export async function closeRedis() {
  if (client) {
    await client.quit();
    console.log('✅ Redis connection closed');
  }
}

export default { initRedis, getCache, setCache, deleteCache, clearCachePattern, setSession, getSession, deleteSession, isRedisConnected, closeRedis };
