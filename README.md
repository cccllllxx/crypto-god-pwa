# 🚀 Crypto God - リアルタイム暗号資産ダッシュボード

モバイルファースト設計のPWA対応クリプトダッシュボード。サイバーパンクテーマのUIでリアルタイム価格、市場センチメント、最新ニュースを提供。

## ✨ 機能

- **リアルタイム価格トラッキング**: BTC、ETH、SOLの24時間価格変動をBinance APIから取得
- **市場センチメント**: Fear & Greed Indexをビジュアルゲージで表示
- **クリプトニュース**: CoinTelegraph & CoinDeskから最新ニュースを自動取得
- **PWA対応**: ホーム画面に追加してアプリのように使用可能
- **レスポンシブデザイン**: モバイル最適化、iOS SafariのPWA対応

## 🛠️ 技術スタック

- **Framework**: Next.js 16.1.6 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Data**: Binance Public API, Alternative.me FNG API, RSS Parser

## 🚦 セットアップ & 起動

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev

# ブラウザで開く
# http://localhost:3000
```

## 📱 PWAとしてインストール

### iOS Safari
1. Safariでアプリを開く
2. 共有ボタン → 「ホーム画面に追加」
3. アプリ名を確認して「追加」

### Android Chrome
1. Chromeでアプリを開く
2. メニュー (⋮) → 「アプリをインストール」
3. 「インストール」をタップ

### Desktop Chrome
1. アドレスバー右側のインストールアイコン(+)をクリック
2. 「インストール」をクリック

## 📂 プロジェクト構造

```
crypto-god-pwa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── news/route.ts       # RSS Proxy API
│   │   ├── layout.tsx              # Root Layout (PWA設定)
│   │   ├── page.tsx                # Home Page
│   │   └── globals.css             # Global Styles
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── market-view.tsx     # メインダッシュボード
│   │   │   ├── sentiment-gauge.tsx # Fear & Greed Index
│   │   │   ├── price-ticker.tsx    # 価格トラッカー
│   │   │   └── news-feed.tsx       # ニュースフィード
│   │   └── layout/
│   │       └── mobile-nav.tsx      # ボトムナビゲーション
│   ├── lib/
│   │   └── utils.ts                # ユーティリティ関数
│   └── types/
│       └── index.ts                # TypeScript型定義
├── public/
│   ├── manifest.json               # PWA Manifest
│   ├── icon-192x192.svg            # アプリアイコン
│   └── icon-512x512.svg            # アプリアイコン
└── package.json
```

## 🎨 デザインコンセプト

- **テーマ**: Cyberpunk Finance
- **カラーパレット**:
  - Background: `#09090b` (Deep Black)
  - Accent Green: `#22c55e` (Neon Green)
  - Accent Red: `#ef4444` (Neon Red)
  - Glass Effect: `backdrop-blur-xl` + `rgba(24, 24, 27, 0.5)`

## 📊 データソース

- **価格データ**: Binance Public API (10秒ごとに更新)
- **センチメント**: Alternative.me Fear & Greed Index (5分ごとに更新)
- **ニュース**: CoinTelegraph & CoinDesk RSS Feeds (2分ごとに更新)

## ⚡ パフォーマンス最適化

- Server-Side Rendering (SSR) for API routes
- Client-Side Caching with SWR strategy
- Image optimization with Next.js Image
- Code splitting & lazy loading
- Automatic font optimization

## 📝 ライセンス

MIT License

## 🤝 コントリビューション

Issues & Pull Requests大歓迎！

---

**Powered by Next.js 16 | Made with ❤️ for Crypto Community**
