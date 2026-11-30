import React, { createContext, useContext, useEffect, useState } from 'react';
import type { SiteData } from '../types';
import { apiRequest } from '../lib/api';
import { FALLBACK_SITE_DATA } from '../lib/fallbackData';

interface SiteContextValue {
  site: SiteData | null;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  site: FALLBACK_SITE_DATA,
  loading: true,
  error: null,
  refreshSite: async () => { },
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<SiteData | null>(FALLBACK_SITE_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSite = async () => {
    try {
      const data = await apiRequest<SiteData>('/api/v1/site');
      setSite(data);
      setError(null);
    } catch (err) {
      setSite((prev) => prev || FALLBACK_SITE_DATA);
      setError(err instanceof Error ? err.message : 'Unable to load institutional data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSite();
  }, []);

  return (
    <SiteContext.Provider value={{ site, loading, error, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
