# TailScope — Submission

**Track:** Analytics, Data & Media with CoinGecko Data

- Live app: https://tailscope-xi.vercel.app/
- Public repo: https://github.com/SouBeatrizKaroline/HackathonSolanaLongTail_TailScope

## Description

TailScope turns Solana market data into shareable research. Discover trending pools, understand liquidity and risk signals, investigate public wallets and export clear research briefs powered by CoinGecko and Solana on-chain data.

## Demo script (2:40)

**0:00–0:20 · Market**  
Which Solana pools are moving, and how much liquidity supports that activity? TailScope puts those numbers side by side. The source and UTC retrieval time appear above the recap.

**0:20–1:00 · Filter and copy**  
Select a category. The recap now compares only those pools. Look at the largest price move and the highest volume. They can belong to different pools. Compare the buy and sell counts, then copy the recap with its sample size and source.

**1:00–1:45 · Research**  
Open a pool. TailScope checks the mint and freeze authorities and the share held by the largest token accounts. TailScore summarizes these signals using a heuristic. Copy a research brief or export JSON. If the RPC check fails, the report stays unavailable.

**1:45–2:20 · Wallet and liquidity**  
Enter a public wallet address to examine its holdings. Then compare exit sizes in Liquidity. Distinguish Jupiter quotes from estimated impact. No signature is required.

**2:20–2:40 · Repository**  
CoinGecko supplies market data, GeckoTerminal provides a public fallback, and Solana RPC verifies token details. The repository explains the methodology and how to reproduce the analysis.

Only demonstrate verified live results. Clearly label illustrative data and unavailable sources.

## Before submitting

- [ ] Verify production deployment and live API results.
- [ ] Run typecheck, tests and build.
- [ ] Capture 2–4 actual screenshots or GIFs and embed in README.
- [ ] Record and publish a publicly viewable demo (maximum 3 minutes).
- [ ] Check attribution and ensure no credentials are committed or bundled.
- [ ] Confirm eligibility and build dates.
