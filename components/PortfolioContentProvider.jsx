'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { profile as defaultProfile } from '@/lib/data';
import { readRows } from '@/lib/portfolio-api';

const PortfolioContentContext = createContext(defaultProfile);

export function PortfolioContentProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile);

  useEffect(() => {
    readRows('portfolio_profile', 'select=content&id=eq.1')
      .then(rows => { if (rows[0]?.content) setProfile(current => ({ ...current, ...rows[0].content })); })
      .catch(() => {});
  }, []);

  return <PortfolioContentContext.Provider value={profile}>{children}</PortfolioContentContext.Provider>;
}

export function usePortfolioProfile() {
  return useContext(PortfolioContentContext);
}
