import { NextResponse } from 'next/server';
import Parser from 'rss-parser';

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
  contentSnippet?: string;
}

export async function GET() {
  try {
    const allNews: NewsItem[] = [];

    await Promise.allSettled(
      RSS_FEEDS.map(async (feedUrl) => {
        try {
          const feed = await parser.parseURL(feedUrl);
          const source = feedUrl.includes('cointelegraph') ? 'CoinTelegraph' : 'CoinDesk';

          feed.items.slice(0, 10).forEach((item) => {
            allNews.push({
              title: item.title || 'Untitled',
              link: item.link || '',
              pubDate: item.pubDate || new Date().toISOString(),
              source,
              contentSnippet: item.contentSnippet?.substring(0, 150) || '',
            });
          });
        } catch (err) {
          console.error(`Failed to fetch ${feedUrl}:`, err);
        }
      })
    );

    allNews.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    return NextResponse.json(
      { news: allNews.slice(0, 20) },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('RSS fetch error:', error);
    return NextResponse.json(
      { news: [], error: 'Failed to fetch news' },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=30',
        },
      }
    );
  }
}
