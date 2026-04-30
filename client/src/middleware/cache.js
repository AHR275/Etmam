const memoryCache = new Map();

export function getCache(key) {
  const item = memoryCache.get(key);

  if (!item) return null;

  // Check if the cache is expired
  if (Date.now() > item.expiresAt) {
    memoryCache.delete(key); // Delete expired cache item
    return null;
  }

  return item.data; // Return the cached data
}

export function setCache(key, data, ttlMs = 30_000) {
  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs, // Set expiration time for the cache
  });
}

export function deleteCache(key) {
  memoryCache.delete(key); // Delete a specific cache item by key
}

export function clearCache() {
  memoryCache.clear(); // Clear all cache
}

export function deleteCacheByPrefix(prefix) {
  for (const key of memoryCache.keys()) {
    if (key.startsWith(prefix)) {
      memoryCache.delete(key); // Delete cache items that start with a specific prefix
    }
  }
}