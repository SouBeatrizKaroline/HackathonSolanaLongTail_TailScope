# Superteam Earn Submission Guide — TailScope

**Selected Track:** **Long Tail: Analytics, Data & Media with CoinGecko Data**  
*(Per hackathon rules: one project enters one track.)*

---

### Project Name
**TailScope**

### Live App URL
`https://tailscope-xi.vercel.app/`

### GitHub Repository (Remember to set to Public!)
`https://github.com/SouBeatrizKaroline/HackathonSolanaLongTail_TailScope`

### Short Description (for Superteam Earn form)
TailScope turns Solana long-tail DEX & tokenized stock data from CoinGecko API into actionable market stories, risk-adjusted TailScores, and shareable research dossiers:
- **Automated Daily Market Recap:** Synthesizes live CoinGecko Solana trending/new pools into a 1-click X/Twitter recap highlighting top gainers, volume leaders, and thin-liquidity warnings.
- **On-Chain Audit & Media Export:** Combines CoinGecko pool telemetry with live Solana Mainnet JSON-RPC checks (`mintAuthority`, `freezeAuthority`, Top-10 holder concentration) to generate a Markdown Research Dossier, 3-part X thread, and structured JSON output.
- **Wallet Attribution & Live Exit Liquidity:** Scans any Solana wallet's SPL holdings (`getTokenAccountsByOwner` + CoinGecko Onchain prices) and queries live Jupiter DEX routes to calculate max safe position sizes (<2% slippage).

### 3-Minute Demo Video Script (YouTube / Loom / X)
1. **0:00–0:45 (Radar & Daily Recap):** Open `https://tailscope-xi.vercel.app/`, point out the live **CoinGecko Pro Live** status badge, the **Daily Recap** bar (click *Copy Thread*), KPI strip, and SVG momentum sparklines. Switch between *Trending* and *New Pools*.
2. **0:45–1:35 (AI Audit & Media Export):** Click **Audit** on any pool, show the 5-step execution trace, Solana SPL Mint/Freeze authority & Top-10 holder check, and export the **Markdown Dossier** and **X Thread**.
3. **1:35–2:20 (Wallet & Live Jupiter Liquidity):** Open **Wallet** to scan a Solana address and show plain-English attribution. Open **Liquidity** to show the live **Jupiter Quote** (`Meteora / Raydium / Orca` route) and position sizer.
4. **2:20–2:45 (Wrap-up & Legal):** Show the non-custodial Risk Disclaimer & Privacy Policy modal in the footer and the open-source GitHub repo.
