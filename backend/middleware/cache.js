/**
 * Cache middleware stub — Redis removed from project
 * These functions are no-ops to keep middleware signatures intact
 * If you later reintroduce Redis, re-implement with actual cache logic.
 */
export function cacheMiddleware(/* ttl = 3600 */) {
  return (req, res, next) => {
    // No caching performed — pass through
    next();
  };
}

export function invalidateCachePattern(/* pattern */) {
  return (req, res, next) => {
    // No invalidation required — pass through
    next();
  };
}

export default { cacheMiddleware, invalidateCachePattern };
