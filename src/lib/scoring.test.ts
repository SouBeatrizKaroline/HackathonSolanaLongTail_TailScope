import { describe, expect, it } from 'vitest';
import { evaluateLongTailRisk, simulateExitImpact } from './scoring';
import type { PoolTelemetry, SolanaMintAudit } from '../types';

const basePool: PoolTelemetry = {
  id: 'pool-1',
  address: 'PoolAddr111',
  name: 'Jupiter / USDC',
  symbol: 'JUP',
  baseTokenAddress: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
  quoteSymbol: 'USDC',
  dexName: 'Raydium CLMM',
  category: 'defi',
  priceUsd: 1.05,
  priceChange1h: 1.2,
  priceChange24h: 6.4,
  volume24hUsd: 420_000,
  liquidityUsd: 850_000,
  fdvUsd: 1_500_000_000,
  marketCapUsd: 1_000_000_000,
  buys24h: 1400,
  sells24h: 900,
  buyers24h: 620,
  sellers24h: 410,
  poolCreatedAt: '2024-01-31T00:00:00Z',
  source: 'demo-fixture'
};

describe('evaluateLongTailRisk', () => {
  it('assigns high score and ACCUMULATE for deep healthy pool with clean mint', () => {
    const cleanAudit: SolanaMintAudit = {
      mint: basePool.baseTokenAddress,
      exists: true,
      decimals: 6,
      supplyFormatted: 1_000_000_000,
      mintAuthorityActive: false,
      freezeAuthorityActive: false,
      top1HolderPct: 12,
      top10HolderPct: 38,
      rpcSource: 'solana-mainnet-rpc'
    };

    const report = evaluateLongTailRisk(basePool, cleanAudit);
    expect(report.tailScore).toBeGreaterThanOrEqual(75);
    expect(report.action).toBe('ACCUMULATE');
    expect(report.riskLevel).toBe('LOW');
  });

  it('flags thin liquidity and active mint authority as CRITICAL / AVOID', () => {
    const riskyPool: PoolTelemetry = {
      ...basePool,
      liquidityUsd: 8_500,
      volume24hUsd: 260_000,
      buys24h: 120,
      sells24h: 480
    };
    const riskyAudit: SolanaMintAudit = {
      mint: 'RiskyMint',
      exists: true,
      decimals: 9,
      supplyFormatted: 1_000_000,
      mintAuthorityActive: true,
      freezeAuthorityActive: true,
      top1HolderPct: 55,
      top10HolderPct: 88,
      rpcSource: 'solana-mainnet-rpc'
    };

    const report = evaluateLongTailRisk(riskyPool, riskyAudit);
    expect(report.tailScore).toBeLessThan(35);
    expect(report.riskLevel).toBe('CRITICAL');
    expect(report.action).toBe('AVOID');
    expect(report.flags.some((f) => f.code === 'THIN_LIQUIDITY')).toBe(true);
    expect(report.flags.some((f) => f.code === 'MINT_AUTHORITY_ACTIVE')).toBe(true);
  });
});

describe('simulateExitImpact', () => {
  it('computes monotonically increasing slippage and safe max position', () => {
    const sim = simulateExitImpact(basePool, [500, 5000, 25000]);
    expect(sim.tiers).toHaveLength(3);
    expect(sim.tiers[0].estimatedSlippagePct).toBeLessThan(
      sim.tiers[1].estimatedSlippagePct
    );
    expect(sim.tiers[1].estimatedSlippagePct).toBeLessThan(
      sim.tiers[2].estimatedSlippagePct
    );
    expect(sim.maxSafePositionUsd).toBe(8500);
  });
});
