'use client';

import { useState, useEffect, useCallback } from 'react';
import { SiteConfig, defaultSiteConfig, mergeWithDefaults } from '@/lib/site-config';

interface UseSiteConfigReturn {
  config: SiteConfig;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Cache for the site config to avoid unnecessary fetches
let configCache: SiteConfig | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useSiteConfig(): UseSiteConfigReturn {
  const [config, setConfig] = useState<SiteConfig>(defaultSiteConfig);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async (forceRefresh = false) => {
    // Check cache first
    const now = Date.now();
    if (!forceRefresh && configCache && (now - cacheTimestamp) < CACHE_DURATION) {
      setConfig(configCache);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/admin/site-config', {
        cache: 'no-store',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch site configuration');
      }
      
      const data = await response.json();
      const mergedConfig = mergeWithDefaults(data, defaultSiteConfig);
      
      // Update cache
      configCache = mergedConfig;
      cacheTimestamp = Date.now();
      
      setConfig(mergedConfig);
    } catch (err) {
      console.error('Error fetching site config:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fall back to default config on error
      setConfig(defaultSiteConfig);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    await fetchConfig(true);
  }, [fetchConfig]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return { config, isLoading, error, refetch };
}

// Helper hook to get a specific section of the config
export function useSiteConfigSection<K extends keyof SiteConfig>(
  section: K
): { data: SiteConfig[K]; isLoading: boolean; error: string | null } {
  const { config, isLoading, error } = useSiteConfig();
  return {
    data: config[section],
    isLoading,
    error,
  };
}

// Invalidate cache (call this after updates)
export function invalidateSiteConfigCache(): void {
  configCache = null;
  cacheTimestamp = 0;
}
