# TailScope — Solana Long-Tail Analytics, Data Stories & On-Chain Risk Terminal

> **Track:** **Long Tail: Analytics, Data & Media with CoinGecko Data**  
> **Live App:** [https://tailscope-xi.vercel.app/](https://tailscope-xi.vercel.app/)  
> **Data by [CoinGecko API](https://www.coingecko.com/en/api)** × **Solana Mainnet JSON-RPC** × **Jupiter Quote API**

TailScope turns raw Solana long-tail DEX telemetry into **actionable data stories, risk-adjusted scores, and shareable research briefs**—showing what the numbers mean, not just the numbers.

---

## How Coingecko API is used

TailScope uses CoinGecko API (supporting both **Analyst / Pro** via `x-cg-pro-api-key` and **Demo** via `x-cg-demo-api-key`, with a zero-key public Onchain fallback) as its core market intelligence engine:

- `GET /onchain/networks/solana/trending_pools` — Live trending Solana DEX pools, 1h/24h price change, reserve depth (`reserve_in_usd`), FDV, and 24h buy/sell transaction counts.
- `GET /onchain/networks/solana/new_pools` — Newly launched long-tail Solana pools for early discovery and liquidity-risk screening.
- `GET /onchain/search/pools?query=...&network=solana` — Instant lookup across Solana tokens, pools, and mint addresses.
- `GET /onchain/simple/networks/solana/token_price/{addresses}` — Batch SPL token pricing and 24h change for wallet portfolio attribution.

All CoinGecko-powered views and exported reports prominently attribute **Data by CoinGecko API**.

---

## How Solana is used

TailScope pairs CoinGecko market telemetry with direct, read-only **Solana Mainnet JSON-RPC** and **Jupiter** execution routing:

- `getAccountInfo` (`jsonParsed`) — Verifies SPL mint existence, decimals, total supply, active `mintAuthority`, and `freezeAuthority`.
- `getTokenLargestAccounts` — Computes Top-1 and Top-10 holder concentration directly from on-chain token accounts.
- `getTokenAccountsByOwner` — Reads any public Solana wallet's SPL token holdings to compute plain-English daily portfolio attribution.
- **Jupiter Quote API (`lite-api.jup.ag/swap/v1/quote`)** — Fetches live executable exit quotes and DEX routing paths (Orca, Raydium, Meteora, etc.) alongside constant-product AMM depth sizing.

---

## Key Features

1. **Automated Daily Market Recap & Radar (`RadarView`):** Synthesizes top gainers, volume leaders, and thin-liquidity warnings into a 1-click shareable X thread, paired with Market KPIs, momentum sparklines, and category filters (*Stocks / RWA*, *DeFi*, *Long-Tail*, *Meme*).
2. **On-Chain Audit & Research Dossier Generator (`AgentView`):** Runs a 5-step pipeline (`DISCOVER → VERIFY_RPC → SCORE → SIMULATE_EXIT → SYNTHESIZE`) and exports a **Markdown Research Dossier**, **3-Part X Thread**, or **Structured JSON** payload.
3. **Consumer Wallet Long-Tail Scanner (`WalletView`):** Scans any Solana wallet address and explains *"What moved my portfolio today?"* in plain English.
4. **Live Exit Liquidity & Position Sizer (`TradeView`):** Shows live Jupiter exit quotes, active DEX routes, and a recommended max safe position (<2% slippage).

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

---

## Documentation & Legal

- [Architecture & TailScore Methodology](./docs/ARCHITECTURE.md)
- [Risk Disclaimer (Not Financial Advice)](./docs/DISCLAIMER.md)
- [Privacy Policy (Zero-Server / Local-Only)](./docs/PRIVACY.md)
- [Terms of Use](./docs/TERMS.md)
- [Superteam Earn Submission Guide](./docs/SUBMISSION.md)

---

*Data by [CoinGecko API](https://www.coingecko.com/en/api)*
