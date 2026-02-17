'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Eye,
  Newspaper,
  ExternalLink,
  Clock,
  TrendingUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTimeAgo } from '@/lib/utils';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet: string;
  category: 'trade' | 'alpha' | 'general';
}

interface CategorizedNews {
  trade: NewsItem[];
  alpha: NewsItem[];
  general: NewsItem[];
}

type NewsTab = 'trade' | 'alpha' | 'general';

const TABS: { id: NewsTab; label: string; icon: typeof Zap; color: string; description: string }[] = [
  {
    id: 'trade',
    label: 'トレード速報',
    icon: Zap,
    color: 'text-yellow-500',
    description: '急騰/急落・取引所関連・清算情報',
  },
  {
    id: 'alpha',
    label: 'アルファ情報',
    icon: Eye,
    color: 'text-purple-500',
    description: '見落としがちな開発動向・提携・技術',
  },
  {
    id: 'general',
    label: '一般ニュース',
    icon: Newspaper,
    color: 'text-blue-500',
    description: '市場全体の動向・時事ニュース',
  },
];

export function NewsView() {
  const [news, setNews] = useState<CategorizedNews>({ trade: [], alpha: [], general: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<NewsTab>('trade');
  const [refreshing, setRefreshing] = useState(false);

  const fetchNews = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      setNews({
        trade: data.trade || [],
        alpha: data.alpha || [],
        general: data.general || [],
      });
    } catch (err) {
      console.error('Failed to fetch news:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(() => fetchNews(), 120000);
    return () => clearInterval(interval);
  }, []);

  const activeItems = news[activeTab];
  const currentTabConfig = TABS.find((t) => t.id === activeTab);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-zinc-950 via-zinc-900 to-black pb-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.05),transparent_50%)]"></div>

      <div className="relative z-10 max-w-lg mx-auto px-4 py-8">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-500" />
              <h1 className="text-2xl font-black text-zinc-100">ニュースセンター</h1>
            </div>
            <button
              onClick={() => fetchNews(true)}
              disabled={refreshing}
              className="p-2 rounded-xl bg-zinc-800/50 border border-zinc-700/50 hover:bg-zinc-700/50 transition-colors"
            >
              <RefreshCw className={cn('w-4 h-4 text-zinc-400', refreshing && 'animate-spin')} />
            </button>
          </div>
          <p className="text-sm text-zinc-500">
            CoinTelegraph / CoinDesk / CryptoCompare / Reddit
          </p>
        </motion.header>

        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none pb-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const count = news[tab.id]?.length || 0;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 flex-shrink-0',
                  isActive
                    ? 'bg-zinc-800 border border-zinc-700 text-zinc-100'
                    : 'bg-zinc-900/30 border border-zinc-800/50 text-zinc-500 hover:text-zinc-300'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="newsTab"
                    className="absolute inset-0 bg-zinc-800 rounded-xl border border-zinc-700"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <Icon className={cn('w-4 h-4', isActive ? tab.color : '')} />
                  {tab.label}
                  {count > 0 && (
                    <span className={cn(
                      'px-1.5 py-0.5 rounded-full text-xs font-mono',
                      isActive ? 'bg-zinc-700 text-zinc-300' : 'bg-zinc-800/50 text-zinc-600'
                    )}>
                      {count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {currentTabConfig && (
          <div className="mb-4 px-1">
            <p className="text-xs text-zinc-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {currentTabConfig.description}
            </p>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="glass-panel rounded-2xl p-4 animate-pulse">
                <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-zinc-800 rounded w-1/2 mb-3"></div>
                <div className="h-3 bg-zinc-800 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : activeItems.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center">
            <p className="text-zinc-500 text-sm">該当するニュースがありません</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {activeItems.map((item, idx) => (
                <motion.a
                  key={`${item.link}-${idx}`}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="block group"
                >
                  <div className="glass-panel rounded-2xl p-4 hover:border-zinc-700 transition-all duration-200">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-green-400 transition-colors line-clamp-2 flex-1">
                        {item.title}
                      </h4>
                      <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-green-500 transition-colors flex-shrink-0 mt-0.5" />
                    </div>

                    {item.contentSnippet && (
                      <p className="text-xs text-zinc-500 mb-3 line-clamp-2">
                        {item.contentSnippet}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-1 rounded-md bg-zinc-800/50 text-zinc-400 font-semibold">
                        {item.source}
                      </span>
                      <div className="flex items-center gap-1 text-zinc-600">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(item.pubDate)}</span>
                      </div>
                    </div>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
