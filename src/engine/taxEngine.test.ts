import { describe, expect, it } from 'vitest';
import {
  calculateIrpfMonthly,
  calculateSimplesEffectiveRate,
  runSimulation,
} from './taxEngine';

describe('calculateIrpfMonthly (IRPF 2026 - Lei 15.270/2025)', () => {
  it('isenta completamente rendas tributáveis até R$ 5.000/mês', () => {
    expect(calculateIrpfMonthly(5000, 500).irpf).toBe(0);
    expect(calculateIrpfMonthly(3500, 0).irpf).toBe(0);
  });

  it('aplica redução gradual entre R$ 5.000,01 e R$ 7.350,00', () => {
    const res = calculateIrpfMonthly(6000, 800);
    expect(res.reductionApplied).toBeGreaterThan(0);
    expect(res.irpf).toBeGreaterThan(0);
    expect(res.irpf).toBeLessThan(600);
  });

  it('aplica alíquota cheia de 27,5% sem redutor acima de R$ 7.350', () => {
    const res = calculateIrpfMonthly(15000, 1695.11);
    expect(res.reductionApplied).toBe(0);
    expect(res.irpf).toBeGreaterThan(2500);
  });
});

describe('calculateSimplesEffectiveRate', () => {
  it('retorna 6% na primeira faixa do Anexo III', () => {
    const res = calculateSimplesEffectiveRate(150_000, 'III');
    expect(res.effectiveRate).toBeCloseTo(0.06, 5);
    expect(res.bracketIndex).toBe(1);
  });

  it('calcula alíquota efetiva progressiva na segunda faixa do Anexo III', () => {
    // RBT12 = 300.000 -> (300000 * 0.112 - 9360) / 300000 = 0.0808
    const res = calculateSimplesEffectiveRate(300_000, 'III');
    expect(res.effectiveRate).toBeCloseTo(0.0808, 4);
    expect(res.bracketIndex).toBe(2);
  });
});

describe('runSimulation', () => {
  it('recomenda Simples Nacional com Fator R para médico faturando R$ 15.000/mês em 2027', () => {
    const result = runSimulation({
      monthlyRevenue: 15000,
      activityId: 'saude',
      horizon: '2027',
      meiPreset: 'vigente',
      livroCaixaMonthly: 1000,
      issRate: 0.02,
      accountingFeeMonthly: 350,
      includeAccountingFee: true,
    });

    // Saúde é profissão regulamentada -> vedada ao MEI e Nanoempreendedor
    expect(result.scenarios.some((s) => s.id === 'mei')).toBe(false);
    expect(result.scenarios.some((s) => s.id === 'nano')).toBe(false);
    // Redução de 60% sobre 10,5% = 4,2%
    expect(result.effectiveIbsCbsRate).toBeCloseTo(0.042, 4);
    expect(result.bestScenario.id).toBe('simples');
    expect(result.simplesScenario.badge).toContain('Fator R');
    expect(result.monthlySavingsVsPf).toBeGreaterThan(2000);
  });

  it('identifica Nanoempreendedor e MEI para serviços gerais faturando R$ 3.000/mês', () => {
    const result = runSimulation({
      monthlyRevenue: 3000,
      activityId: 'servicos_gerais',
      horizon: '2027',
      meiPreset: 'vigente',
      livroCaixaMonthly: 0,
      issRate: 0.02,
      accountingFeeMonthly: 350,
      includeAccountingFee: true,
    });

    expect(result.scenarios.some((s) => s.id === 'nano')).toBe(true);
    expect(result.scenarios.some((s) => s.id === 'mei')).toBe(true);
    expect(result.bestScenario.id).toBe('mei');
  });

  it('alterna teto de MEI/Nanoempreendedor entre vigente (R$ 81k) e projeção 2027 (R$ 110k)', () => {
    const baseInput = {
      monthlyRevenue: 4200, // R$ 50.400/ano -> acima de 40,5k, abaixo de 55k
      activityId: 'servicos_gerais' as const,
      horizon: '2027' as const,
      livroCaixaMonthly: 0,
      issRate: 0.02,
      accountingFeeMonthly: 350,
      includeAccountingFee: true,
    };

    const vigente = runSimulation({ ...baseInput, meiPreset: 'vigente' });
    const projecao = runSimulation({ ...baseInput, meiPreset: 'projecao_2027' });

    expect(vigente.scenarios.some((s) => s.id === 'nano')).toBe(false);
    expect(projecao.scenarios.some((s) => s.id === 'nano')).toBe(true);
  });

  it('zera ISS e aplica alíquota cheia de 26,5% na projeção plena de 2033', () => {
    const result = runSimulation({
      monthlyRevenue: 12000,
      activityId: 'regulamentada_geral',
      horizon: '2033',
      meiPreset: 'vigente',
      livroCaixaMonthly: 0,
      issRate: 0.05,
      accountingFeeMonthly: 350,
      includeAccountingFee: true,
    });

    // Redução 30% sobre 26,5% = 18,55%
    expect(result.effectiveIbsCbsRate).toBeCloseTo(0.1855, 4);
    const issItem = result.pfScenario.items.find((i) => i.label.includes('ISS'));
    expect(issItem?.amount).toBe(0);
  });

  it('aplica retenção de 11% de INSS (teto R$ 932,31) quando autônomo presta serviço para empresas (PJ)', () => {
    const result = runSimulation({
      monthlyRevenue: 15000,
      activityId: 'saude',
      horizon: '2027',
      meiPreset: 'projecao_2027',
      livroCaixaMonthly: 0,
      issRate: 0,
      accountingFeeMonthly: 0,
      includeAccountingFee: false,
      pfClientType: 'pj',
    });

    // 11% sobre o teto de R$ 8.475,55 = R$ 932,31
    expect(result.pfScenario.breakdown.inss).toBeCloseTo(932.31, 2);
    expect(result.pfScenario.breakdown.cbs).toBeCloseTo(624.0, 2);
    expect(result.pfScenario.breakdown.ibs).toBeCloseTo(6.0, 2);
  });

  it('orienta Lucro Presumido ou Real quando o faturamento anual excede R$ 4,8 milhões', () => {
    const result = runSimulation({
      monthlyRevenue: 450000,
      activityId: 'servicos_gerais',
      horizon: '2027',
      meiPreset: 'vigente',
      livroCaixaMonthly: 0,
      issRate: 0.02,
      accountingFeeMonthly: 350,
      includeAccountingFee: true,
    });

    expect(result.simplesScenario.eligible).toBe(false);
    expect(result.recommendationHeadline).toContain('Lucro Presumido');
    expect(result.pfScenario.shortTitle).toBe('PF + CNPJ Técnico');
  });
});
