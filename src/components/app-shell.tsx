'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MarketView } from './dashboard/market-view';
import { NewsView } from './dashboard/news-view';
import { SettingsView } from './dashboard/settings-view';
import { MobileNav } from './layout/mobile-nav';

export type TabId = 'home' | 'news' | 'settings';

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabId>('home');

  return (
    <>
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <MarketView />
          </motion.div>
        )}
        {activeTab === 'news' && (
          <motion.div
            key="news"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <NewsView />
          </motion.div>
        )}
        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <SettingsView />
          </motion.div>
        )}
      </AnimatePresence>
      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
    </>
  );
}
