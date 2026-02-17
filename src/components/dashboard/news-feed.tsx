'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Newspaper, ExternalLink, Clock } from 'lucide-react';
import { formatTimeAgo } from '@/lib/utils';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet?: string;
}

export function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch('/api/news');
        const data = await res.json();
        setNews(data.news || []);
      } catch (err) {
        console.error('Failed to fetch news:', err);
        setNews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
    const interval = setInterval(fetchNews, 120000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Newspaper className="w-5 h-5 text-zinc-400" />
          <h3 className="text-lg font-bold text-zinc-100">最新ニュース</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-zinc-800 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Newspaper className="w-5 h-5 text-zinc-400" />
          <h3 className="text-lg font-bold text-zinc-100">最新ニュース</h3>
        </div>
        <p className="text-zinc-500 text-sm">ニュースを取得できませんでした</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <Newspaper className="w-5 h-5 text-zinc-400" />
        <h3 className="text-lg font-bold text-zinc-100">最新ニュース</h3>
        <div className="ml-auto text-xs text-zinc-600 font-mono">
          {news.length} 記事
        </div>
      </div>

      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
        {news.map((item, idx) => (
          <motion.a
            key={`${item.link}-${idx}`}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="block group"
          >
            <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800/50 hover:border-zinc-700 hover:bg-zinc-900/50 transition-all duration-200">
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
      </div>
    </div>
  );
}
