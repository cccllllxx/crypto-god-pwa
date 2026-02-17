'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface FearGreedData {
  value: string;
  value_classification: string;
  timestamp: string;
}

export function SentimentGauge() {
  const [data, setData] = useState<FearGreedData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSentiment = async () => {
      try {
        const res = await fetch('https://api.alternative.me/fng/?limit=1');
        const json = await res.json();
        if (json.data && json.data[0]) {
          setData(json.data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch Fear & Greed Index:', err);
        setData({
          value: '50',
          value_classification: 'Neutral',
          timestamp: new Date().toISOString(),
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSentiment();
    const interval = setInterval(fetchSentiment, 300000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-zinc-800 rounded w-32 mb-4"></div>
        <div className="h-24 bg-zinc-800 rounded"></div>
      </div>
    );
  }

  const value = parseInt(data?.value || '50');
  const sentiment = data?.value_classification || 'Neutral';
  const rotation = (value / 100) * 180 - 90;

  const getSentimentColor = () => {
    if (value <= 25) return 'text-red-500';
    if (value <= 45) return 'text-orange-500';
    if (value <= 55) return 'text-yellow-500';
    if (value <= 75) return 'text-lime-500';
    return 'text-green-500';
  };

  const getGradient = () => {
    if (value <= 25) return 'from-red-500 to-orange-500';
    if (value <= 45) return 'from-orange-500 to-yellow-500';
    if (value <= 55) return 'from-yellow-500 to-lime-500';
    if (value <= 75) return 'from-lime-500 to-green-500';
    return 'from-green-500 to-emerald-500';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-transparent rounded-full blur-2xl"></div>
      
      <div className="flex items-center justify-between mb-4 relative">
        <h3 className="text-lg font-bold text-zinc-100">市場センチメント</h3>
        {value >= 50 ? (
          <TrendingUp className="w-5 h-5 text-green-500" />
        ) : (
          <TrendingDown className="w-5 h-5 text-red-500" />
        )}
      </div>

      <div className="relative flex flex-col items-center">
        <div className="relative w-48 h-24 mb-4">
          <svg viewBox="0 0 200 100" className="w-full h-full">
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="25%" stopColor="#f97316" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="75%" stopColor="#84cc16" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
            <path
              d="M 20 90 A 80 80 0 0 1 180 90"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 20 90 A 80 80 0 0 1 180 90"
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>
          
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 bottom-0 w-1 h-16 bg-white rounded-full"
            style={{
              transformOrigin: 'bottom center',
            }}
            initial={{ rotate: -90 }}
            animate={{ rotate: rotation }}
            transition={{ type: 'spring', stiffness: 60, damping: 15 }}
          >
            <div className="absolute -top-2 -left-1 w-3 h-3 bg-white rounded-full shadow-lg"></div>
          </motion.div>
        </div>

        <motion.div
          className={`text-5xl font-black mb-2 bg-gradient-to-r ${getGradient()} bg-clip-text text-transparent`}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {value}
        </motion.div>

        <div className={`text-sm font-semibold uppercase tracking-wider ${getSentimentColor()}`}>
          {sentiment}
        </div>

        <div className="mt-3 text-xs text-zinc-500">
          Fear & Greed Index
        </div>
      </div>
    </div>
  );
}
