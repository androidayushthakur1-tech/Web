import { useState, useEffect } from 'react';
import { dataCache, CACHE_DURATION } from '../utils/cache';

interface UseCacheOptions {
  cacheKey: string;
  fetchData: () => Promise<any>;
  cacheDuration?: number;
  dependencies?: any[];
}

export function useCache<T>({
  cacheKey,
  fetchData,
  cacheDuration = CACHE_DURATION.MEDIUM,
  dependencies = []
}: UseCacheOptions) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        
        // Try to get from cache first
        const cachedData = dataCache.get<T>(cacheKey);
        
        if (cachedData) {
          console.log(`[Cache] Hit: ${cacheKey}`);
          if (mounted) {
            setData(cachedData);
            setLoading(false);
          }
          return;
        }

        console.log(`[Cache] Miss: ${cacheKey} - Fetching...`);
        
        // Fetch fresh data
        const freshData = await fetchData();
        
        if (mounted) {
          // Cache the data
          dataCache.set(cacheKey, freshData, cacheDuration);
          setData(freshData);
          setLoading(false);
        }
      } catch (err) {
        console.error(`[Cache] Error fetching ${cacheKey}:`, err);
        if (mounted) {
          setError(err as Error);
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [cacheKey, cacheDuration, ...dependencies]);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const freshData = await fetchData();
      dataCache.set(cacheKey, freshData, cacheDuration);
      setData(freshData);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const clearCache = () => {
    dataCache.remove(cacheKey);
  };

  return { data, loading, error, refetch, clearCache };
}
