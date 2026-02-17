'use client';

import { motion } from 'framer-motion';
import { LayoutDashboard, Newspaper, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TabId } from '@/components/app-shell';

interface MobileNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; icon: typeof LayoutDashboard; label: string }[] = [
  { id: 'home', icon: LayoutDashboard, label: 'ホーム' },
  { id: 'news', icon: Newspaper, label: 'ニュース' },
  { id: 'settings', icon: Settings, label: '設定' },
];

export function MobileNav({ activeTab, onTabChange }: MobileNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-2xl bg-zinc-950/80 border-t border-white/5"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>

      <div className="relative max-w-lg mx-auto px-4">
        <div className="flex items-center justify-around py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'relative flex flex-col items-center gap-1 py-2 px-6 rounded-2xl transition-all duration-300',
                  isActive && 'bg-zinc-900/50'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl border border-green-500/20"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{
                    scale: isActive ? 1.1 : 1,
                    y: isActive ? -2 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="relative"
                >
                  <Icon
                    className={cn(
                      'w-6 h-6 transition-colors duration-300',
                      isActive ? 'text-green-500' : 'text-zinc-600'
                    )}
                  />
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -inset-2 bg-green-500/20 rounded-full blur-md -z-10"
                    />
                  )}
                </motion.div>

                <span
                  className={cn(
                    'text-xs font-semibold transition-colors duration-300',
                    isActive ? 'text-green-400' : 'text-zinc-600'
                  )}
                >
                  {item.label}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="indicator"
                    className="absolute -bottom-1 left-1/2 w-1 h-1 bg-green-500 rounded-full"
                    style={{ x: '-50%' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-800 rounded-t-full"></div>
    </nav>
  );
}
