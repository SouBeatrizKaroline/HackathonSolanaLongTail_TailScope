# TailScope Architecture & Scoring Methodology

## 1. System Overview

TailScope is a client-side TypeScript + React + Tailwind PWA combining **CoinGecko Onchain & Market APIs** with **Solana Mainnet JSON-RPC** telemetry:

```
┌───────────────────────────┐     ┌────────────────────────────────┐
│   CoinGecko API (Pro/Demo)│     │   Solana Mainnet JSON-RPC      │
│ • /onchain/trending_pools │     │ • getAccountInfo (jsonParsed)  │
│ • /onchain/new_pools      │     │ • getTokenLargestAccounts      │
│ • /onchain/search/pools   │     │ • getTokenAccountsByOwner      │
│ • /onchain/token_price    │     └───────────────┬────────────────┘
└─────────────┬─────────────┘                     │
              └───────────────┬───────────────────┘
                              ▼
             ┌────────────────────────────────────┐
             │  TailSentinel Deterministic Engine │
             │  • evaluateLongTailRisk() -> 0-100 │
             │  • simulateExitImpact() -> AMM     │
             │  • Markdown / X Thread / JSON      │
             └────────────────────────────────────┘
```

## 2. Deterministic TailScore (0–100)

Computed in `src/lib/scoring.ts`:
- **Liquidity Depth:** Penalizes pools below $25K (`THIN_LIQUIDITY`) and $100K (`MODERATE_LIQUIDITY`); rewards >$100K reserves.
- **Liquidity / FDV Ratio:** Flags pools where `< 1.5%` of FDV is backed by on-chain liquidity.
- **Volume / Liquidity Turnover:** Flags `> 18x` 24h turnover as potential wash/bot activity.
- **Order-Flow Imbalance:** Evaluates 24h buy-vs-sell transaction share.
- **Solana SPL Mint Audit:** Penalizes active `mintAuthority`, active `freezeAuthority`, and Top-10 holder concentration `> 65%`.

## 3. AMM Exit Slippage & Position Sizer

Models constant-product quote-side reserve (`quoteReserve = liquidityUsd / 2`):
- Price impact: `dx / (quoteReserve + dx)`
- **Max Safe Position:** Sized at `2%` of quote-side reserve to keep expected exit slippage `< 2%`.
