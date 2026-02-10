// Cache utility for data caching
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresIn: number;
}

class DataCache {
  private storage: Storage;

  constructor() {
    this.storage = localStorage;
  }

  // Set cache with expiration
  set<T>(key: string, data: T, expiresInMs: number = 5 * 60 * 1000): void {
    try {
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiresIn: expiresInMs,
      };
      this.storage.setItem(key, JSON.stringify(cacheItem));
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  // Get cache if not expired
  get<T>(key: string): T | null {
    try {
      const item = this.storage.getItem(key);
      if (!item) return null;

      const cacheItem: CacheItem<T> = JSON.parse(item);
      const now = Date.now();

      // Check if expired
      if (now - cacheItem.timestamp > cacheItem.expiresIn) {
        this.remove(key);
        return null;
      }

      return cacheItem.data;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Remove cache item
  remove(key: string): void {
    try {
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Cache remove error:', error);
    }
  }

  // Clear all cache
  clear(): void {
    try {
      this.storage.clear();
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  // Clear expired items
  clearExpired(): void {
    try {
      const keys = Object.keys(this.storage);
      keys.forEach((key) => {
        this.get(key); // This will remove expired items
      });
    } catch (error) {
      console.error('Cache clearExpired error:', error);
    }
  }
}

export const dataCache = new DataCache();

// Cache keys
export const CACHE_KEYS = {
  SERVICES: 'services',
  CATEGORIES: 'categories',
  PACKAGES: 'packages',
  USER_PROFILE: 'user_profile',
  CART: 'cart',
  ORDERS: 'orders',
};

// Cache durations (in milliseconds)
export const CACHE_DURATION = {
  SHORT: 2 * 60 * 1000, // 2 minutes
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 30 * 60 * 1000, // 30 minutes
  VERY_LONG: 24 * 60 * 60 * 1000, // 24 hours
};
