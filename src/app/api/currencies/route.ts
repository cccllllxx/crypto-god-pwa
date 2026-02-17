import { NextResponse } from 'next/server';

export const revalidate = 3600;

interface BinanceSymbolInfo {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  status: string;
}

interface CurrencyItem {
  symbol: string;
  baseAsset: string;
}

export async function GET() {
  try {
    const res = await fetch('https://api.binance.com/api/v3/exchangeInfo', {
      next: { revalidate: 3600 },
    });
    const data = await res.json();

    if (!data.symbols || !Array.isArray(data.symbols)) {
      return NextResponse.json({ currencies: [] });
    }

    const usdtPairs: CurrencyItem[] = data.symbols
      .filter(
        (s: BinanceSymbolInfo) =>
          s.quoteAsset === 'USDT' && s.status === 'TRADING'
      )
      .map((s: BinanceSymbolInfo) => ({
        symbol: s.symbol,
        baseAsset: s.baseAsset,
      }))
      .sort((a: CurrencyItem, b: CurrencyItem) => a.baseAsset.localeCompare(b.baseAsset));

    return NextResponse.json(
      { currencies: usdtPairs },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
        },
      }
    );
  } catch (error) {
    console.error('Failed to fetch Binance exchange info:', error);
    return NextResponse.json({ currencies: [] });
  }
}
