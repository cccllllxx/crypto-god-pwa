'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatPrice, formatPercentage } from '@/lib/utils';
import { useSettings, AVAILABLE_CURRENCIES, type CurrencyInfo } from '@/lib/settings-context';

interface CryptoPrice {
  symbol: string;
  name: string;
  price: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
}

interface BinanceTickerItem {
  symbol: string;
  lastPrice: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
}

export function PriceTicker() {
  const { settings } = useSettings();
  const [prices, setPrices] = useState<CryptoPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const symbols = settings.selectedCurrencies;
        if (symbols.length === 0) {
          setPrices([]);
          setLoading(false);
          return;
        }

        const symbolsParam = encodeURIComponent(JSON.stringify(symbols));
        const res = await fetch(
          `https://api.binance.com/api/v3/ticker/24hr?symbols=${symbolsParam}`
        );
        const data: unknown = await res.json();

        if (!Array.isArray(data)) {
          console.error('Binance API returned unexpected format:', data);
          setPrices([]);
          setLoading(false);
          return;
        }

        const currencyMap = new Map<string, string>(
          AVAILABLE_CURRENCIES.map((c: CurrencyInfo) => [c.symbol, c.name])
        );

        const dataMap = new Map<string, BinanceTickerItem>();
        for (const item of data as BinanceTickerItem[]) {
          dataMap.set(item.symbol, item);
        }

        const formatted: CryptoPrice[] = symbols
          .map((sym) => {
            const item = dataMap.get(sym);
            if (!item) return null;
            return {
              symbol: sym,
              name: currencyMap.get(sym) || sym.replace('USDT', ''),
              price: parseFloat(item.lastPrice),
              priceChange: parseFloat(item.priceChange),
              priceChangePercent: parseFloat(item.priceChangePercent),
              volume: parseFloat(item.volume),
            };
          })
          .filter((x): x is CryptoPrice => x !== null);

        setPrices(formatted);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch prices:', err);
        setPrices([]);
        setLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, settings.priceInterval);
    return () => clearInterval(interval);
  }, [settings.selectedCurrencies, settings.priceInterval]);

  if (loading) {
    return (
      <div className="space-y-3">
        {settings.selectedCurrencies.map((s) => (
          <div key={s} className="glass-panel rounded-2xl p-4 animate-pulse">
            <div className="h-5 bg-zinc-800 rounded w-24 mb-2"></div>
            <div className="h-8 bg-zinc-800 rounded w-32"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {prices.map((crypto, idx) => {
          const isPositive = crypto.priceChangePercent >= 0;
          const Icon = isPositive ? TrendingUp : TrendingDown;
          const colorClass = isPositive ? 'text-green-500' : 'text-red-500';
          const bgClass = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';
          const glowClass = isPositive ? 'neon-green-glow' : 'neon-red-glow';

          return (
            <motion.div
              key={crypto.symbol}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.1 }}
              layout
              className={`glass-panel rounded-2xl p-4 relative overflow-hidden ${glowClass}`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 ${bgClass} rounded-full blur-2xl opacity-30`}></div>

              <div className="relative flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                      {crypto.name}
                    </h4>
                    <Activity className="w-3 h-3 text-zinc-600 animate-pulse" />
                  </div>

                  <motion.div
                    key={crypto.price}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    className="text-2xl font-black text-zinc-100 mb-1"
                  >
                    {formatPrice(crypto.price)}
                  </motion.div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-600">24h Vol:</span>
                    <span className="text-zinc-400 font-mono">
                      {crypto.volume.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <div className={`flex items-center gap-1 ${colorClass} text-sm font-bold mb-1`}>
                    <Icon className="w-4 h-4" />
                    <span>{formatPercentage(crypto.priceChangePercent)}</span>
                  </div>
                  <div className={`text-xs font-mono ${colorClass}`}>
                    {isPositive ? '+' : ''}{formatPrice(crypto.priceChange)}
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-800 overflow-hidden">
                <motion.div
                  className={`h-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                  initial={{ width: '0%' }}
                  animate={{ width: `${Math.min(Math.abs(crypto.priceChangePercent) * 5, 100)}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
