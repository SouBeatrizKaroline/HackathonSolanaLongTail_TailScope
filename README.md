# TailScope — Solana Market Intelligence

**Beyond the numbers. Understand the market.**

[Live app](https://tailscope-xi.vercel.app/) · [Submission guide](docs/SUBMISSION.md) · [Methodology](docs/ARCHITECTURE.md)

Built for **Long Tail: Analytics, Data & Media with CoinGecko Data**.

TailScope helps researchers and creators turn Solana pool activity into readable, shareable market research.

| Explore | Understand |
| --- | --- |
| Market overview | Trending and new pools, liquidity, volume and daily recap |
| Token research | On-chain checks, risk indicators and exportable research |
| Wallet insights | Public SPL holdings and price attribution |
| Liquidity analysis | Exit quotes and estimated price impact |

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

The public feed needs no key. Optional personal CoinGecko credentials can be entered in Settings for the browser session; never embed shared or production secrets in frontend environment variables.

```bash
npm run typecheck
npm test
npm run build
```

## How CoinGecko API is used

Trending and new Solana pools, pool search and token prices power market recaps, liquidity indicators and wallet attribution. The public GeckoTerminal on-chain feed is a fallback. Illustrative fixtures are not live market data.

## How Solana is used

Mainnet JSON-RPC reads mint/freeze authorities, largest token accounts and public SPL holdings. Jupiter quotes support exit-liquidity research. No signing or custody is required.

## Demo and screenshots

See [submission checklist](docs/SUBMISSION.md). Actual screenshots and a public demo video must be added before submission.

## Limitations

TailScore is a heuristic, not financial advice. The order bar compares reported buy and sell counts over 24 hours. Missing counts default to zero. Recaps cover only the filtered pools and show the retrieval time in UTC. Token exports pause when RPC verification fails. API availability and rate limits can affect results.

[Privacy](docs/PRIVACY.md) · [Disclaimer](docs/DISCLAIMER.md) · [Terms](docs/TERMS.md)

Data by [CoinGecko API](https://www.coingecko.com/en/api).
