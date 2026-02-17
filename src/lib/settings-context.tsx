'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface CurrencyInfo {
  symbol: string;
  name: string;
  shortName: string;
}

export const AVAILABLE_CURRENCIES: CurrencyInfo[] = [
  { symbol: 'BTCUSDT', name: 'Bitcoin', shortName: 'BTC' },
  { symbol: 'ETHUSDT', name: 'Ethereum', shortName: 'ETH' },
  { symbol: 'SOLUSDT', name: 'Solana', shortName: 'SOL' },
  { symbol: 'XRPUSDT', name: 'XRP', shortName: 'XRP' },
  { symbol: 'ADAUSDT', name: 'Cardano', shortName: 'ADA' },
  { symbol: 'DOGEUSDT', name: 'Dogecoin', shortName: 'DOGE' },
  { symbol: 'AVAXUSDT', name: 'Avalanche', shortName: 'AVAX' },
  { symbol: 'DOTUSDT', name: 'Polkadot', shortName: 'DOT' },
  { symbol: 'LINKUSDT', name: 'Chainlink', shortName: 'LINK' },
  { symbol: 'MATICUSDT', name: 'Polygon', shortName: 'MATIC' },
];

export interface Settings {
  selectedCurrencies: string[];
  priceInterval: number;
  newsInterval: number;
}

const DEFAULT_SETTINGS: Settings = {
  selectedCurrencies: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'],
  priceInterval: 10000,
  newsInterval: 120000,
};

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => void;
  toggleCurrency: (symbol: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const STORAGE_KEY = 'crypto-god-settings';

function loadSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<Settings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    /* ignore parse errors */
  }
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: Settings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore storage errors */
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      saveSettings(settings);
    }
  }, [settings, mounted]);

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const toggleCurrency = useCallback((symbol: string) => {
    setSettings((prev) => {
      const exists = prev.selectedCurrencies.includes(symbol);
      if (exists && prev.selectedCurrencies.length <= 1) return prev;
      const selectedCurrencies = exists
        ? prev.selectedCurrencies.filter((s) => s !== symbol)
        : [...prev.selectedCurrencies, symbol];
      return { ...prev, selectedCurrencies };
    });
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, toggleCurrency }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
