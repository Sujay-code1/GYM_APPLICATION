/**
 * Request Cache for Frontend
 * Prevents duplicate simultaneous API calls
 * Useful for race conditions and unnecessary requests
 */

const requestCache = new Map();

export async function cachedFetch(url, options = {}) {
  // Create cache key from URL and important options
  const cacheKey = JSON.stringify({ url, ...options });

  // Return pending promise if request already in flight
  if (requestCache.has(cacheKey)) {
    console.log(`⏳ Using pending request for: ${url}`);
    return requestCache.get(cacheKey);
  }

  // Make the actual request
  const promise = fetch(url, options)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    })
    .finally(() => {
      // Clear cache after request completes
      requestCache.delete(cacheKey);
    });

  // Store promise to deduplicate concurrent requests
  requestCache.set(cacheKey, promise);

  return promise;
}

/**
 * Debounced search function
 * Prevents excessive API calls during typing
 */
export function createDebouncedSearch(searchFn, delay = 300) {
  let timeoutId;

  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => searchFn(...args), delay);
  };
}

/**
 * Batch request handler
 * Useful for fetching multiple resources efficiently
 */
export async function batchFetch(urls) {
  try {
    const results = await Promise.all(
      urls.map(url => cachedFetch(url).catch(err => ({ error: err.message })))
    );
    return results;
  } catch (error) {
    console.error('Batch fetch failed:', error);
    throw error;
  }
}

/**
 * Clear request cache (useful after mutations)
 */
export function clearRequestCache() {
  requestCache.clear();
  console.log('✅ Request cache cleared');
}

export default { cachedFetch, createDebouncedSearch, batchFetch, clearRequestCache };
