'use client';

import { motion } from 'framer-motion';
import { SentimentGauge } from './sentiment-gauge';
import { PriceTicker } from './price-ticker';
import { NewsFeed } from './news-feed';
import { Sparkles } from 'lucide-react';

export function MarketView() {
  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-zinc-950 via-zinc-900 to-black pb-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.05),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.05),transparent_50%)]"></div>
      
      <div className="relative z-10 max-w-lg mx-auto px-4 py-8">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-green-500" />
              <h1 className="text-3xl font-black bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 bg-clip-text text-transparent">
                Crypto God
              </h1>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-zinc-600 font-mono">LIVE</span>
            </div>
          </div>
          <p className="text-sm text-zinc-500">
            リアルタイム市場データ & ニュース
          </p>
        </motion.header>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <SentimentGauge />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <div className="w-1 h-4 bg-green-500 rounded-full"></div>
              価格トラッカー
            </h2>
            <PriceTicker />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <NewsFeed />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-xs text-zinc-700"
        >
          データ提供: Binance • Alternative.me • CoinTelegraph • CoinDesk
        </motion.div>
      </div>
    </div>
  );
}
