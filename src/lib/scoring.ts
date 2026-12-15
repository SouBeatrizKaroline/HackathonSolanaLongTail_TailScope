import type {
  AgentAction,
  ExitSimulation,
  ExitSimulationTier,
  PoolTelemetry,
  RiskFlag,
  RiskLevel,
  SolanaMintAudit,
  TailRiskReport
} from '../types';

export function evaluateLongTailRisk(
  pool: PoolTelemetry,
  audit?: SolanaMintAudit
): TailRiskReport {
  let score = 78;
  const flags: RiskFlag[] = [];

  const liquidity = Math.max(pool.liquidityUsd, 1);
  const fdv = Math.max(pool.fdvUsd || pool.marketCapUsd || liquidity, 1);
  const liquidityToFdvPct = Number(((liquidity / fdv) * 100).toFixed(2));
  const turnover24h = Number((pool.volume24hUsd / liquidity).toFixed(2));

  const totalTx = Math.max(pool.buys24h + pool.sells24h, 1);
  const buyPressurePct = Number(((pool.buys24h / totalTx) * 100).toFixed(1));

  // 1. Liquidity depth check
  if (pool.liquidityUsd < 25_000) {
    score -= 28;
    flags.push({
      code: 'THIN_LIQUIDITY',
      severity: 'critical',
      label: 'Thin Pool Liquidity',
      detail: `Reserve is only $${Math.round(pool.liquidityUsd).toLocaleString()}, creating high exit slippage.`
    });
  } else if (pool.liquidityUsd < 100_000) {
    score -= 12;
    flags.push({
      code: 'MODERATE_LIQUIDITY',
      severity: 'warn',
      label: 'Moderate Liquidity',
      detail: `Pool depth of $${Math.round(pool.liquidityUsd).toLocaleString()} limits institutional-size exits.`
    });
  } else {
    score += 8;
    flags.push({
      code: 'DEEP_POOL',
      severity: 'info',
      label: 'Healthy Pool Depth',
      detail: `$${Math.round(pool.liquidityUsd).toLocaleString()} in on-chain reserves.`
    });
  }

  // 2. Liquidity to FDV ratio
  if (liquidityToFdvPct < 1.5) {
    score -= 15;
    flags.push({
      code: 'LOW_LIQ_FDV_RATIO',
      severity: 'warn',
      label: 'Low Liquidity / FDV',
      detail: `Only ${liquidityToFdvPct}% of FDV is backed by pool liquidity.`
    });
  }

  // 3. Volume / Liquidity turnover (wash-trading heuristic)
  if (turnover24h > 18) {
    score -= 16;
    flags.push({
      code: 'WASH_TURNOVER_SPIKE',
      severity: 'warn',
      label: 'Elevated Turnover Ratio',
      detail: `24h volume is ${turnover24h}x pool liquidity—monitor for bot/wash activity.`
    });
  }

  // 4. Buy/sell order flow imbalance
  if (buyPressurePct < 35) {
    score -= 10;
    flags.push({
      code: 'SELL_PRESSURE',
      severity: 'warn',
      label: 'Heavy Sell Flow',
      detail: `Only ${buyPressurePct}% of 24h trades are buys.`
    });
  } else if (buyPressurePct >= 55 && pool.volume24hUsd > 50_000) {
    score += 6;
    flags.push({
      code: 'ORGANIC_DEMAND',
      severity: 'info',
      label: 'Positive Buy Flow',
      detail: `${buyPressurePct}% buy-side order flow across ${totalTx.toLocaleString()} trades.`
    });
  }

  // 5. On-chain Solana SPL Mint Audit
  if (audit) {
    if (audit.mintAuthorityActive) {
      score -= 22;
      flags.push({
        code: 'MINT_AUTHORITY_ACTIVE',
        severity: 'critical',
        label: 'Mint Authority Active',
        detail: 'Issuer can still mint additional supply on Solana.'
      });
    }
    if (audit.freezeAuthorityActive) {
      score -= 14;
      flags.push({
        code: 'FREEZE_AUTHORITY_ACTIVE',
        severity: 'warn',
        label: 'Freeze Authority Active',
        detail: 'Token accounts can be frozen by the authority (expected for regulated RWAs/stocks).'
      });
    }
    if (audit.top10HolderPct > 65) {
      score -= 15;
      flags.push({
        code: 'CONCENTRATED_HOLDERS',
        severity: 'warn',
        label: 'High Holder Concentration',
        detail: `Top 10 accounts hold ${audit.top10HolderPct.toFixed(1)}% of total supply.`
      });
    } else if (audit.top10HolderPct > 0) {
      score += 5;
      flags.push({
        code: 'DISTRIBUTED_SUPPLY',
        severity: 'info',
        label: 'Healthy Distribution',
        detail: `Top 10 accounts hold ${audit.top10HolderPct.toFixed(1)}% of supply.`
      });
    }
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  let riskLevel: RiskLevel = 'LOW';
  if (clampedScore < 35) riskLevel = 'CRITICAL';
  else if (clampedScore < 55) riskLevel = 'HIGH';
  else if (clampedScore < 75) riskLevel = 'MEDIUM';

  let action: AgentAction = 'WATCH';
  if (clampedScore >= 75 && buyPressurePct >= 50) action = 'ACCUMULATE';
  else if (clampedScore < 45) action = 'AVOID';

  return {
    tailScore: clampedScore,
    riskLevel,
    action,
    liquidityToFdvPct,
    turnover24h,
    buyPressurePct,
    flags
  };
}

export function simulateExitImpact(
  pool: PoolTelemetry,
  tradeSizesUsd: number[] = [250, 1000, 5000, 15000]
): ExitSimulation {
  const liquidity = Math.max(pool.liquidityUsd, 100);
  // Constant-product AMM approximation: half of pool reserve is quote side
  const quoteReserveUsd = liquidity / 2;

  const tiers: ExitSimulationTier[] = tradeSizesUsd.map((size) => {
    // Price impact = dx / (x + dx)
    const rawImpact = (size / (quoteReserveUsd + size)) * 100;
    const estimatedSlippagePct = Number(Math.min(99.9, rawImpact).toFixed(2));
    const effectivePriceUsd = Number(
      (pool.priceUsd * (1 - estimatedSlippagePct / 100)).toFixed(6)
    );
    const netProceedsUsd = Number(
      (size * (1 - estimatedSlippagePct / 100)).toFixed(2)
    );

    let warning: string | null = null;
    if (estimatedSlippagePct >= 10) {
      warning = 'Severe slippage: split into TWAP orders or reduce size.';
    } else if (estimatedSlippagePct >= 3) {
      warning = 'Moderate slippage: consider routing via Jupiter split routes.';
    }

    return {
      tradeSizeUsd: size,
      estimatedSlippagePct,
      effectivePriceUsd,
      netProceedsUsd,
      warning
    };
  });

  // Safe max position = 2% of quote reserve to keep slippage < ~2%
  const maxSafePositionUsd = Math.round(quoteReserveUsd * 0.02);

  return {
    poolSymbol: pool.symbol,
    liquidityUsd: pool.liquidityUsd,
    maxSafePositionUsd,
    tiers
  };
}
