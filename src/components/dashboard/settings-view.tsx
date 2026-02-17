'use client';

import { motion } from 'framer-motion';
import { Settings, Check, Clock, Coins, Info, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings, AVAILABLE_CURRENCIES } from '@/lib/settings-context';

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
          <p className="text-sm text-zinc-500">
            表示通貨と更新間隔をカスタマイズ
          </p>
        </motion.header>

        <div className="space-y-6">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Coins className="w-4 h-4 text-green-500" />
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">表示する通貨</h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_CURRENCIES.map((currency) => {
                const isSelected = settings.selectedCurrencies.includes(currency.symbol);
                return (
                  <button
                    key={currency.symbol}
                    onClick={() => toggleCurrency(currency.symbol)}
                    className={cn(
                      'glass-panel rounded-xl p-3 flex items-center gap-3 transition-all duration-200',
                      isSelected
                        ? 'border-green-500/30 bg-green-500/5'
                        : 'hover:bg-zinc-800/50'
                    )}
                  >
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black',
                      isSelected
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-zinc-800 text-zinc-500'
                    )}>
                      {currency.shortName}
                    </div>
                    <div className="flex-1 text-left">
                      <div className={cn(
                        'text-sm font-semibold',
                        isSelected ? 'text-zinc-100' : 'text-zinc-500'
                      )}>
                        {currency.name}
                      </div>
                    </div>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                      >
                        <Check className="w-3 h-3 text-black" />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
              <Info className="w-3 h-3" />
              最低1つは選択してください
            </p>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-blue-500" />
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">価格の更新間隔</h2>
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
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">ニュースの更新間隔</h2>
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
                <span className="text-zinc-400 font-mono">1.0.0</span>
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
