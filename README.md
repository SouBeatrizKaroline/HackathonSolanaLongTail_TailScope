# TailScope — Solana Long-Tail Intelligence, AI Agent & Seeker PWA

> Built for the **CoinGecko API × Superteam "Long Tail" Solana Hackathon**  
> **Data by CoinGecko API** × **Solana Mainnet JSON-RPC**

TailScope unifies long-tail market discovery, autonomous on-chain risk auditing, consumer wallet attribution, liquidity-aware trade sizing, and mobile-first Solana Seeker PWA ergonomics into a single application designed across all five hackathon tracks.

---

## Hackathon Track Alignment

| Track | How TailScope Delivers |
| --- | --- |
| **Analytics, Data & Media** | Live Trending & New Solana DEX Pools (`RadarView`), tokenized stocks/RWA & DeFi categorization, TailScore health ratings, and 1-click **Markdown Research Dossier** + **3-part X/Twitter Thread** export. |
| **AI Agents** | **TailSentinel** (`src/lib/agent.ts`) runs an autonomous 5-step pipeline (`DISCOVER → VERIFY_RPC → SCORE → SIMULATE_EXIT → SYNTHESIZE`) producing an actionable `ACCUMULATE` / `WATCH` / `AVOID` verdict with itemized flags. |
| **Consumer Apps** | **Wallet Long-Tail Scanner** (`WalletView`) queries Solana SPL holdings via `getTokenAccountsByOwner`, prices them via CoinGecko Onchain, and summarizes *"What moved my portfolio today?"* in plain English. |
| **Trading & Financial Markets** | **Exit Liquidity & Position Sizer** (`TradeView`) simulates AMM price impact across trade sizes ($250–$25,000), computes the recommended max safe position (<2% slippage), and deep-links to Jupiter Swap. |
| **Seeker Mobile Apps** | Installable **PWA** (`manifest.webmanifest` + `sw.js`) with a dark OLED theme, 44px+ touch targets, and thumb-friendly bottom tab navigation tailored for **Solana Seeker**. |

---

## CoinGecko API Endpoints Used

- `GET /onchain/networks/solana/trending_pools` — Live trending Solana DEX pools
- `GET /onchain/networks/solana/new_pools` — Newly launched long-tail Solana pools
- `GET /onchain/search/pools?query=...&network=solana` — Instant token, pool, and mint search
- `GET /onchain/simple/networks/solana/token_price/{addresses}` — Batch SPL token pricing & 24h change for wallet attribution

Supports both **CoinGecko Analyst / Pro** (`x-cg-pro-api-key`) and **Demo** (`x-cg-demo-api-key`) plans via `.env` or the in-app **Add API Key** modal (stored locally in `localStorage`), plus built-in offline demo fixtures so anyone can test immediately.

## Solana Mainnet JSON-RPC Usage

- `getAccountInfo` (`jsonParsed`) — Verifies SPL mint existence, decimals, total supply, active `mintAuthority`, and `freezeAuthority`
- `getTokenLargestAccounts` — Computes Top-1 and Top-10 holder concentration
- `getTokenAccountsByOwner` — Fetches live SPL token balances for any Solana wallet

---

## Quick Start

```bash
npm install
cp .env.example .env
# Optional: add your CoinGecko Analyst/Pro API key to VITE_COINGECKO_API_KEY
npm run dev
```

### Run Tests & Production Build

```bash
npm run typecheck
npm test
npm run build
```

## Deploy to Vercel / Netlify

1. Import this repository in Vercel or Netlify.
2. Build command: `npm run build` · Output directory: `dist`.
3. Optionally set `VITE_COINGECKO_API_KEY` and `VITE_COINGECKO_PLAN=pro` in environment variables (or enter your key directly in the app's Settings modal).

---

*Data by CoinGecko API*
