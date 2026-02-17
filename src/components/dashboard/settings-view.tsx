'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Check, Clock, Search, Plus, X, Coins, Info, Shield, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings, AVAILABLE_CURRENCIES } from '@/lib/settings-context';

interface BinanceCurrency {
  symbol: string;
  baseAsset: string;
}

const PRICE_INTERVALS = [
  { value: 5000, label: '5秒' },
  { value: 10000, label: '10秒' },
  { value: 30000, label: '30秒' },
  { value: 60000, label: '1分' },
];

const NEWS_INTERVALS = [
  { value: 60000, label: '1分' },
  { value: 120000, label: '2分' },
  { value: 300000, label: '5分' },
  { value: 600000, label: '10分' },
];

export function SettingsView() {
  const { settings, updateSettings, toggleCurrency } = useSettings();
  const [allCurrencies, setAllCurrencies] = useState<BinanceCurrency[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    if (showSearch && allCurrencies.length === 0) {
      setLoadingCurrencies(true);
      fetch('/api/currencies')
        .then((res) => res.json())
        .then((data) => {
          setAllCurrencies(data.currencies || []);
        })
        .catch((err) => {
          console.error('Failed to fetch currencies:', err);
        })
        .finally(() => setLoadingCurrencies(false));
    }
  }, [showSearch, allCurrencies.length]);

  const selectedSet = useMemo(
    () => new Set(settings.selectedCurrencies),
    [settings.selectedCurrencies]
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toUpperCase().trim();
    return allCurrencies
      .filter(
        (c) =>
          (c.baseAsset.includes(q) || c.symbol.includes(q)) &&
          !selectedSet.has(c.symbol)
      )
      .slice(0, 20);
  }, [searchQuery, allCurrencies, selectedSet]);

  const selectedCurrencyNames = useMemo(() => {
    const hardcodedMap = new Map(AVAILABLE_CURRENCIES.map((c) => [c.symbol, c.name]));
    const binanceMap = new Map(allCurrencies.map((c) => [c.symbol, c.baseAsset]));
    return settings.selectedCurrencies.map((sym) => ({
      symbol: sym,
      name: hardcodedMap.get(sym) || binanceMap.get(sym) || sym.replace('USDT', ''),
      shortName: (hardcodedMap.get(sym)?.substring(0, 4) || sym.replace('USDT', '')),
    }));
  }, [settings.selectedCurrencies, allCurrencies]);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-zinc-950 via-zinc-900 to-black pb-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.04),transparent_50%)]"></div>

      <div className="relative z-10 max-w-lg mx-auto px-4 py-8">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-2">
            <Settings className="w-6 h-6 text-zinc-400" />
            <h1 className="text-2xl font-black text-zinc-100">設定</h1>
          </div>
          <p className="text-sm text-zinc-500">表示通貨と更新間隔をカスタマイズ</p>
        </motion.header>

        <div className="space-y-6">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-green-500" />
                <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                  表示する通貨
                </h2>
                <span className="text-xs text-zinc-600 font-mono">
                  ({settings.selectedCurrencies.length}選択中)
                </span>
              </div>
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={cn(
                  'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                  showSearch
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                )}
              >
                {showSearch ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {showSearch ? '閉じる' : '通貨を追加'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {selectedCurrencyNames.map((currency) => (
                <motion.button
                  key={currency.symbol}
                  layout
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  onClick={() => toggleCurrency(currency.symbol)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20 text-sm"
                >
                  <span className="font-bold text-green-400">
                    {currency.symbol.replace('USDT', '')}
                  </span>
                  <span className="text-zinc-500 text-xs">{currency.name}</span>
                  <X className="w-3 h-3 text-zinc-600 hover:text-red-400 transition-colors" />
                </motion.button>
              ))}
            </div>

            {settings.selectedCurrencies.length <= 1 && (
              <p className="text-xs text-yellow-500/80 flex items-center gap-1 mb-3">
                <Info className="w-3 h-3" />
                最低1つは選択してください
              </p>
            )}

            <AnimatePresence>
              {showSearch && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="glass-panel rounded-2xl p-4">
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="通貨名で検索 (例: BTC, DOGE, SHIB...)"
                        className="w-full pl-10 pr-4 py-3 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-green-500/50 transition-colors"
                        autoFocus
                      />
                    </div>

                    {loadingCurrencies ? (
                      <div className="flex items-center justify-center py-6 gap-2 text-zinc-500">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Binanceから通貨情報を取得中...</span>
                      </div>
                    ) : searchQuery.trim() === '' ? (
                      <p className="text-xs text-zinc-600 text-center py-4">
                        通貨名を入力すると候補が表示されます（700+ペア対応）
                      </p>
                    ) : searchResults.length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-4">
                        「{searchQuery}」に一致する通貨が見つかりません
                      </p>
                    ) : (
                      <div className="space-y-1 max-h-64 overflow-y-auto">
                        {searchResults.map((currency) => (
                          <button
                            key={currency.symbol}
                            onClick={() => {
                              toggleCurrency(currency.symbol);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-800/50 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-black text-zinc-400 group-hover:text-green-400 transition-colors">
                                {currency.baseAsset.substring(0, 4)}
                              </div>
                              <div className="text-left">
                                <div className="text-sm font-semibold text-zinc-300 group-hover:text-zinc-100">
                                  {currency.baseAsset}
                                </div>
                                <div className="text-xs text-zinc-600">
                                  {currency.symbol}
                                </div>
                              </div>
                            </div>
                            <Plus className="w-4 h-4 text-zinc-600 group-hover:text-green-500 transition-colors" />
                          </button>
                        ))}
                      </div>
                    )}

                    {!loadingCurrencies && allCurrencies.length > 0 && (
                      <p className="text-xs text-zinc-700 text-center mt-2">
                        {allCurrencies.length} ペア利用可能
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-blue-500" />
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                価格の更新間隔
              </h2>
            </div>
            <div className="flex gap-2 flex-wrap">
              {PRICE_INTERVALS.map((interval) => {
                const isActive = settings.priceInterval === interval.value;
                return (
                  <button
                    key={interval.value}
                    onClick={() => updateSettings({ priceInterval: interval.value })}
                    className={cn(
                      'px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400'
                        : 'glass-panel text-zinc-500 hover:text-zinc-300'
                    )}
                  >
                    {interval.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
              <Info className="w-3 h-3" />
              短いほどリアルタイムだがデータ通信量が増加
            </p>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-purple-500" />
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                ニュースの更新間隔
              </h2>
            </div>
            <div className="flex gap-2 flex-wrap">
              {NEWS_INTERVALS.map((interval) => {
                const isActive = settings.newsInterval === interval.value;
                return (
                  <button
                    key={interval.value}
                    onClick={() => updateSettings({ newsInterval: interval.value })}
                    className={cn(
                      'px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-purple-500/20 border border-purple-500/30 text-purple-400'
                        : 'glass-panel text-zinc-500 hover:text-zinc-300'
                    )}
                  >
                    {interval.label}
                  </button>
                );
              })}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-green-500" />
              <h2 className="text-sm font-bold text-zinc-300">アプリ情報</h2>
            </div>
            <div className="space-y-2 text-xs text-zinc-500">
              <div className="flex justify-between">
                <span>バージョン</span>
                <span className="text-zinc-400 font-mono">1.1.0</span>
              </div>
              <div className="flex justify-between">
                <span>データソース</span>
                <span className="text-zinc-400">Binance / CryptoCompare / Reddit</span>
              </div>
              <div className="flex justify-between">
                <span>API費用</span>
                <span className="text-green-500 font-semibold">すべて無料</span>
              </div>
              <div className="flex justify-between">
                <span>個人情報</span>
                <span className="text-green-500 font-semibold">収集なし</span>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
