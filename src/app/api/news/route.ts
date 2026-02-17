import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import { batchTranslateToJapanese } from '@/lib/translate';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; CryptoGodBot/1.0)',
  },
});

const RSS_FEEDS = [
  'https://cointelegraph.com/rss',
  'https://www.coindesk.com/arc/outboundfeeds/rss/',
];

export const revalidate = 60;

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet: string;
  category: 'trade' | 'alpha' | 'general';
}

const TRADE_KEYWORDS = [
  'listing', 'delist', 'pump', 'dump', 'whale', 'breakout',
  'surge', 'crash', 'plunge', 'rally', 'short', 'long',
  'liquidat', 'etf', 'sec ', 'hack', 'exploit',
  'exchange', 'trading volume', 'all-time', 'ath',
  'bull', 'bear', 'resistance', 'support', 'price',
  'bitcoin price', 'ethereum price', 'solana price',
  'sell-off', 'correction', 'recover', 'soar', 'drop',
  'billion', 'million', 'inflow', 'outflow',
];

const ALPHA_KEYWORDS = [
  'partnership', 'upgrade', 'testnet', 'mainnet', 'fork',
  'airdrop', 'governance', 'proposal', 'development', 'launch',
  'integration', 'protocol', 'defi', 'layer 2', 'l2',
  'staking', 'yield', 'bridge', 'dao', 'burn',
  'supply', 'halving', 'unlock', 'vesting', 'roadmap',
  'deploy', 'open source', 'audit', 'grant', 'fund',
  'infrastructure', 'scaling', 'zk-', 'zero knowledge',
  'rollup', 'sidechain', 'cross-chain', 'interoper',
];

function categorizeNews(title: string, snippet: string): 'trade' | 'alpha' | 'general' {
  const text = `${title} ${snippet}`.toLowerCase();
  const tradeScore = TRADE_KEYWORDS.reduce((s, kw) => s + (text.includes(kw) ? 1 : 0), 0);
  const alphaScore = ALPHA_KEYWORDS.reduce((s, kw) => s + (text.includes(kw) ? 1 : 0), 0);
  if (tradeScore >= 2) return 'trade';
  if (alphaScore >= 2) return 'alpha';
  if (tradeScore === 1 && alphaScore === 0) return 'trade';
  if (alphaScore === 1 && tradeScore === 0) return 'alpha';
  return 'general';
}

interface CryptoCompareArticle {
  title: string;
  url: string;
  published_on: number;
  source: string;
  body: string;
}

interface RedditPost {
  data: {
    title: string;
    url: string;
    created_utc: number;
    score: number;
    selftext: string;
    link_flair_text: string | null;
  };
}

async function fetchRSSFeeds(): Promise<NewsItem[]> {
  const allNews: NewsItem[] = [];
  await Promise.allSettled(
    RSS_FEEDS.map(async (feedUrl) => {
      try {
        const feed = await parser.parseURL(feedUrl);
        const source = feedUrl.includes('cointelegraph') ? 'CoinTelegraph' : 'CoinDesk';
        feed.items.slice(0, 15).forEach((item) => {
          const title = item.title || 'Untitled';
          const snippet = item.contentSnippet?.substring(0, 200) || '';
          allNews.push({
            title,
            link: item.link || '',
            pubDate: item.pubDate || new Date().toISOString(),
            source,
            contentSnippet: snippet,
            category: categorizeNews(title, snippet),
          });
        });
      } catch (err) {
        console.error(`RSS fetch failed ${feedUrl}:`, err);
      }
    })
  );
  return allNews;
}

async function fetchCryptoCompare(): Promise<NewsItem[]> {
  const items: NewsItem[] = [];
  try {
    const res = await fetch(
      'https://min-api.cryptocompare.com/data/v2/news/?lang=EN&sortOrder=popular',
      { next: { revalidate: 60 } }
    );
    const json = await res.json();
    if (json.Data && Array.isArray(json.Data)) {
      json.Data.slice(0, 20).forEach((a: CryptoCompareArticle) => {
        const title = a.title || '';
        const snippet = (a.body || '').substring(0, 200);
        items.push({
          title,
          link: a.url || '',
          pubDate: new Date(a.published_on * 1000).toISOString(),
          source: a.source || 'CryptoCompare',
          contentSnippet: snippet,
          category: categorizeNews(title, snippet),
        });
      });
    }
  } catch (err) {
    console.error('CryptoCompare fetch failed:', err);
  }
  return items;
}

async function fetchRedditCrypto(): Promise<NewsItem[]> {
  const items: NewsItem[] = [];
  try {
    const res = await fetch(
      'https://www.reddit.com/r/CryptoCurrency/hot.json?limit=25',
      { headers: { 'User-Agent': 'CryptoGodBot/1.0' }, next: { revalidate: 60 } }
    );
    const json = await res.json();
    if (json.data?.children) {
      json.data.children
        .filter((p: RedditPost) => !p.data.link_flair_text?.includes('COMEDY'))
        .slice(0, 15)
        .forEach((p: RedditPost) => {
          const d = p.data;
          const title = d.title || '';
          const snippet = d.selftext?.substring(0, 200) || '';
          items.push({
            title,
            link: d.url.startsWith('/') ? `https://reddit.com${d.url}` : d.url,
            pubDate: new Date(d.created_utc * 1000).toISOString(),
            source: `Reddit (${d.score}pt)`,
            contentSnippet: snippet,
            category: categorizeNews(title, snippet),
          });
        });
    }
  } catch (err) {
    console.error('Reddit fetch failed:', err);
  }
  return items;
}

export async function GET() {
  try {
    const [rssNews, ccNews, redditNews] = await Promise.all([
      fetchRSSFeeds(),
      fetchCryptoCompare(),
      fetchRedditCrypto(),
    ]);

    const allNews = [...rssNews, ...ccNews, ...redditNews];
    allNews.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    const seen = new Set<string>();
    const deduplicated = allNews.filter((item) => {
      const key = item.title.toLowerCase().substring(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const trade = deduplicated.filter((n) => n.category === 'trade').slice(0, 20);
    const alpha = deduplicated.filter((n) => n.category === 'alpha').slice(0, 20);
    const general = deduplicated.filter((n) => n.category === 'general').slice(0, 20);

    const allItems = [...trade, ...alpha, ...general];
    const titles = allItems.map((n) => n.title);
    const snippets = allItems.map((n) => n.contentSnippet);

    const [translatedTitles, translatedSnippets] = await Promise.all([
      batchTranslateToJapanese(titles),
      batchTranslateToJapanese(snippets),
    ]);

    let idx = 0;
    const applyTranslation = (items: NewsItem[]): NewsItem[] =>
      items.map((item) => {
        const translated = {
          ...item,
          title: translatedTitles[idx] || item.title,
          contentSnippet: translatedSnippets[idx] || item.contentSnippet,
        };
        idx++;
        return translated;
      });

    const tradeJa = applyTranslation(trade);
    const alphaJa = applyTranslation(alpha);
    const generalJa = applyTranslation(general);

    return NextResponse.json(
      { trade: tradeJa, alpha: alphaJa, general: generalJa },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('News fetch error:', error);
    return NextResponse.json(
      { trade: [], alpha: [], general: [], error: 'Failed to fetch news' },
      { status: 200, headers: { 'Cache-Control': 'public, s-maxage=30' } }
    );
  }
}
