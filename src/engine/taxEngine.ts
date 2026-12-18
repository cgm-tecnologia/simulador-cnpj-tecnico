import {
  ACTIVITY_PROFILES,
  getActivityProfile,
  TAX_CONFIG,
  type ActivityProfile,
  type ActivityProfileId,
  type MeiLimitPreset,
  type TaxHorizon,
} from '../config/taxConfig';

export type PfClientType = 'pf' | 'pj';

export interface SimulationInput {
  monthlyRevenue: number;
  activityId: ActivityProfileId;
  horizon: TaxHorizon;
  meiPreset: MeiLimitPreset;
  livroCaixaMonthly: number;
  issRate: number;
  accountingFeeMonthly: number;
  includeAccountingFee: boolean;
  /** 'pf' = atende pessoas físicas (INSS 20%); 'pj' = presta serviço a empresas (INSS retido 11%) */
  pfClientType?: PfClientType;
}

export interface CostLineItem {
  label: string;
  amount: number;
  note?: string;
}

export type ScenarioId = 'nano' | 'mei' | 'pf_cnpj_tecnico' | 'simples';

export interface ScenarioBreakdown {
  inss: number;
  irpf: number;
  das: number;
  iss: number;
  cbs: number;
  ibs: number;
  accountingFee: number;
}

export interface ScenarioResult {
  id: ScenarioId;
  title: string;
  shortTitle: string;
  subtitle: string;
  eligible: boolean;
  ineligibleReason?: string;
  monthlyTotal: number;
  annualTotal: number;
  effectiveRate: number;
  monthlyNet: number;
  breakdown: ScenarioBreakdown;
  items: CostLineItem[];
  highlights: string[];
  badge?: string;
}

export interface SimulationResult {
  input: SimulationInput;
  profile: ActivityProfile;
  annualRevenue: number;
  effectiveCbsRate: number;
  effectiveIbsRate: number;
  effectiveIbsCbsRate: number;
  scenarios: ScenarioResult[];
  eligibleScenarios: ScenarioResult[];
  bestScenario: ScenarioResult;
  pfScenario: ScenarioResult;
  simplesScenario: ScenarioResult;
  monthlySavingsVsPf: number;
  annualSavingsVsPf: number;
  recommendationHeadline: string;
  recommendationSummary: string;
}

export interface IrpfResult {
  irpf: number;
  calculationBase: number;
  usedSimplifiedDiscount: boolean;
  reductionApplied: number;
}

/**
 * Calcula o IRPF mensal pela tabela de 2026 (Lei nº 15.270/2025),
 * incluindo o desconto simplificado mensal e o redutor para rendas até R$ 7.350.
 */
export function calculateIrpfMonthly(
  taxableGrossMonthly: number,
  legalDeductions: number,
): IrpfResult {
  if (taxableGrossMonthly <= 0) {
    return {
      irpf: 0,
      calculationBase: 0,
      usedSimplifiedDiscount: false,
      reductionApplied: 0,
    };
  }

  const { irpf: cfg } = TAX_CONFIG;

  // Lei nº 15.270/2025: isenção total para renda tributável mensal até R$ 5.000
  if (taxableGrossMonthly <= cfg.fullExemptionGrossLimit) {
    return {
      irpf: 0,
      calculationBase: Math.max(0, taxableGrossMonthly - legalDeductions),
      usedSimplifiedDiscount: false,
      reductionApplied: 0,
    };
  }

  const usedSimplifiedDiscount = cfg.simplifiedMonthlyDiscount > legalDeductions;
  const effectiveDeduction = Math.max(legalDeductions, cfg.simplifiedMonthlyDiscount);
  const calculationBase = Math.max(0, taxableGrossMonthly - effectiveDeduction);

  const bracket =
    cfg.brackets.find((b) => calculationBase <= b.maxBase) ??
    cfg.brackets[cfg.brackets.length - 1];

  const rawIrpf = Math.max(0, calculationBase * bracket.rate - bracket.deduction);

  let reductionApplied = 0;
  if (taxableGrossMonthly <= cfg.partialReductionGrossLimit) {
    reductionApplied = Math.max(
      0,
      cfg.reductionConstant - cfg.reductionSlope * taxableGrossMonthly,
    );
  }

  const irpf = Math.max(0, rawIrpf - reductionApplied);

  return {
    irpf,
    calculationBase,
    usedSimplifiedDiscount,
    reductionApplied,
  };
}

/**
 * Calcula a alíquota efetiva do Simples Nacional a partir da RBT12 e do Anexo.
 */
export function calculateSimplesEffectiveRate(
  annualRevenue: number,
  anexo: 'I' | 'III' | 'IV' | 'V',
): { effectiveRate: number; nominalRate: number; deduction: number; bracketIndex: number } {
  const table = TAX_CONFIG.simplesTables[anexo];
  if (annualRevenue <= 0) {
    return {
      effectiveRate: table[0].nominalRate,
      nominalRate: table[0].nominalRate,
      deduction: 0,
      bracketIndex: 1,
    };
  }

  const index = table.findIndex((b) => annualRevenue <= b.maxAnnualRevenue);
  const bracketIdx = index === -1 ? table.length - 1 : index;
  const bracket = table[bracketIdx];
  const effectiveRate = Math.max(
    0,
    (annualRevenue * bracket.nominalRate - bracket.deduction) / annualRevenue,
  );

  return {
    effectiveRate,
    nominalRate: bracket.nominalRate,
    deduction: bracket.deduction,
    bracketIndex: bracketIdx + 1,
  };
}

function buildPfScenario(
  input: SimulationInput,
  profile: ActivityProfile,
  effectiveCbsRate: number,
  effectiveIbsRate: number,
  isNano: boolean,
): ScenarioResult {
  const { monthlyRevenue, horizon, issRate } = input;
  const horizonCfg = TAX_CONFIG.horizons[horizon];
  const livroCaixa = Math.min(Math.max(0, input.livroCaixaMonthly), monthlyRevenue);

  const pfClientType: PfClientType = input.pfClientType ?? 'pf';
  const inssRate =
    pfClientType === 'pj'
      ? TAX_CONFIG.inssAutonomoPjRate
      : TAX_CONFIG.inssAutonomoRate;

  // INSS Autônomo: 20% (atendimento a PF) ou 11% retido (serviço a PJ), limitado ao teto
  const inssBase = Math.min(
    Math.max(0, monthlyRevenue - livroCaixa),
    TAX_CONFIG.inssCeiling,
  );
  const inss = inssBase * inssRate;

  // IRPF Carnê-Leão sobre rendimento líquido do Livro Caixa, deduzindo INSS
  const taxableGross = Math.max(0, monthlyRevenue - livroCaixa);
  const irpfCalc = calculateIrpfMonthly(taxableGross, inss);

  // ISS autônomo (apenas em 2027 e para atividades de serviços)
  const iss = horizonCfg.issActive && profile.hasIss ? monthlyRevenue * issRate : 0;

  // CBS e IBS separados (zerados para Nanoempreendedor)
  const cbs = isNano ? 0 : monthlyRevenue * effectiveCbsRate;
  const ibs = isNano ? 0 : monthlyRevenue * effectiveIbsRate;

  const items: CostLineItem[] = [
    {
      label: 'IRPF Mensal (Carnê-Leão)',
      amount: irpfCalc.irpf,
      note:
        taxableGross <= TAX_CONFIG.irpf.fullExemptionGrossLimit
          ? 'Isento pela regra de 2026 (renda tributável até R$ 5.000/mês)'
          : irpfCalc.reductionApplied > 0
            ? 'Com redução gradual 2026 (faixa até R$ 7.350/mês)'
            : livroCaixa > 0
              ? `Após dedução de Livro Caixa e INSS`
              : 'Tabela progressiva 2026 (até 27,5%)',
    },
    {
      label:
        pfClientType === 'pj'
          ? 'INSS Autônomo — Retido por PJ (11%)'
          : 'INSS Autônomo — Clientes PF (20%)',
      amount: inss,
      note:
        monthlyRevenue - livroCaixa >= TAX_CONFIG.inssCeiling
          ? `Limitado ao teto previdenciário (R$ ${TAX_CONFIG.inssCeiling.toLocaleString('pt-BR')})`
          : pfClientType === 'pj'
            ? 'Retenção na fonte pela empresa tomadora (11%)'
            : 'Contribuinte individual — plano normal (20%)',
    },
  ];

  if (profile.hasIss) {
    items.push({
      label: horizonCfg.issActive ? `ISS Autônomo (${(issRate * 100).toFixed(1).replace('.', ',')}%)` : 'ISS (Extinto em 2033)',
      amount: iss,
      note: horizonCfg.issActive
        ? 'Estimativa percentual (alguns municípios cobram ISS fixo anual)'
        : 'Substituído integralmente pelo IBS no cenário pleno',
    });
  }

  if (isNano) {
    items.push({
      label: 'CBS + IBS (Dispensado — Nanoempreendedor)',
      amount: 0,
      note: 'Isento por faturar abaixo de 50% do teto do MEI',
    });
  } else {
    items.push(
      {
        label: `CBS (${(effectiveCbsRate * 100).toFixed(2).replace('.', ',')}%)`,
        amount: cbs,
        note:
          profile.ibsCbsReduction > 0
            ? `Contribuição federal com redução de ${Math.round(profile.ibsCbsReduction * 100)}% (${horizonCfg.label})`
            : `Contribuição federal (${horizonCfg.label})`,
      },
      {
        label: `IBS (${(effectiveIbsRate * 100).toFixed(2).replace('.', ',')}%)`,
        amount: ibs,
        note:
          profile.ibsCbsReduction > 0
            ? `Imposto estadual/municipal com redução de ${Math.round(profile.ibsCbsReduction * 100)}% (${horizonCfg.label})`
            : `Imposto estadual/municipal (${horizonCfg.label})`,
      },
    );
  }

  const monthlyTotal = items.reduce((acc, item) => acc + item.amount, 0);
  const effectiveRate = monthlyRevenue > 0 ? monthlyTotal / monthlyRevenue : 0;

  return {
    id: isNano ? 'nano' : 'pf_cnpj_tecnico',
    title: isNano ? 'Nanoempreendedor (CPF)' : 'Pessoa Física + CNPJ Técnico',
    shortTitle: isNano ? 'Nanoempreendedor' : 'PF + CNPJ Técnico',
    subtitle: isNano
      ? 'Dispensado do CNPJ Técnico e isento de IBS/CBS'
      : 'Atuação no CPF com recolhimento de IBS/CBS',
    eligible: true,
    monthlyTotal,
    annualTotal: monthlyTotal * 12,
    effectiveRate,
    monthlyNet: Math.max(0, monthlyRevenue - monthlyTotal),
    breakdown: {
      inss,
      irpf: irpfCalc.irpf,
      das: 0,
      iss,
      cbs,
      ibs,
      accountingFee: 0,
    },
    items,
    highlights: isNano
      ? [
          'Dispensado de emitir CNPJ Técnico e pagar IBS/CBS',
          'Mantém apenas obrigações de Pessoa Física (IRPF, INSS e ISS)',
          'Atenção: ao ultrapassar o limite anual, passa a recolher IBS/CBS',
        ]
      : [
          'Não cria empresa: mantém IRPF (até 27,5%) e INSS de 20% no CPF',
          'Adiciona CBS + IBS e emissão de NFS-e pelo Emissor Nacional',
          'Pode deduzir despesas operacionais comprovadas no Livro Caixa',
        ],
    badge: isNano ? 'Isento de IBS/CBS' : 'Cenário Base PF',
  };
}

function buildMeiScenario(
  input: SimulationInput,
  profile: ActivityProfile,
  annualRevenue: number,
): ScenarioResult {
  const preset = TAX_CONFIG.meiPresets[input.meiPreset];
  const eligible = profile.allowsMei && annualRevenue <= preset.meiAnnualLimit;

  let ineligibleReason: string | undefined;
  if (!profile.allowsMei) {
    ineligibleReason = 'Profissões regulamentadas são vedadas ao MEI por lei.';
  } else if (annualRevenue > preset.meiAnnualLimit) {
    ineligibleReason = `Faturamento anual excede o teto MEI selecionado (R$ ${preset.meiAnnualLimit.toLocaleString('pt-BR')}/ano).`;
  }

  const dasMei =
    profile.meiType === 'comercio'
      ? TAX_CONFIG.meiMonthlyDas.comercio
      : TAX_CONFIG.meiMonthlyDas.servicos;

  const items: CostLineItem[] = [
    {
      label: 'DAS-MEI Mensal (Fixo)',
      amount: dasMei,
      note: 'Inclui INSS (5% do salário mínimo) + ISS/ICMS fixo',
    },
  ];

  const monthlyTotal = dasMei;
  const effectiveRate = input.monthlyRevenue > 0 ? monthlyTotal / input.monthlyRevenue : 0;

  return {
    id: 'mei',
    title: 'MEI (Microempreendedor Individual)',
    shortTitle: 'MEI',
    subtitle: 'Guia fixa mensal e dispensa de IBS/CBS',
    eligible,
    ineligibleReason,
    monthlyTotal,
    annualTotal: monthlyTotal * 12,
    effectiveRate,
    monthlyNet: Math.max(0, input.monthlyRevenue - monthlyTotal),
    breakdown: {
      inss: TAX_CONFIG.minimumWage * 0.05,
      irpf: 0,
      das: dasMei,
      iss: 0,
      cbs: 0,
      ibs: 0,
      accountingFee: 0,
    },
    items,
    highlights: [
      'Menor carga tributária fixa do Brasil para atividades permitidas',
      'Fica fora da cobrança padrão de IBS/CBS do CNPJ Técnico',
      'Não exige contabilidade mensal obrigatória (mas recomenda-se controle do lucro isento)',
    ],
    badge: eligible ? 'Elegível ao MEI' : 'Indisponível',
  };
}

function buildSimplesOption(
  monthlyRevenue: number,
  annualRevenue: number,
  anexo: 'I' | 'III' | 'IV' | 'V',
  proLabore: number,
  accountingFee: number,
  includeAccountingFee: boolean,
  isFatorROptimized: boolean,
): {
  monthlyTotal: number;
  breakdown: ScenarioBreakdown;
  items: CostLineItem[];
  dasRate: number;
  anexoUsed: 'I' | 'III' | 'IV' | 'V';
  isFatorROptimized: boolean;
} {
  const simplesCalc = calculateSimplesEffectiveRate(annualRevenue, anexo);
  const das = monthlyRevenue * simplesCalc.effectiveRate;

  const cappedProLabore = Math.min(proLabore, TAX_CONFIG.inssCeiling);
  const inssProLabore = cappedProLabore * TAX_CONFIG.inssProLaboreRate;
  const cppAnexoIV = anexo === 'IV' ? proLabore * TAX_CONFIG.inssAnexoIVPatronalRate : 0;
  const irpfProLabore = calculateIrpfMonthly(proLabore, inssProLabore).irpf;
  const appliedAccountingFee = includeAccountingFee && accountingFee > 0 ? accountingFee : 0;

  const items: CostLineItem[] = [
    {
      label: `DAS Simples Nacional (Anexo ${anexo} — ${(simplesCalc.effectiveRate * 100).toFixed(2).replace('.', ',')}%)`,
      amount: das,
      note: isFatorROptimized
        ? `Faixa ${simplesCalc.bracketIndex} — migrado do Anexo V para o III via Fator R (≥ 28%)`
        : `Faixa ${simplesCalc.bracketIndex} da tabela progressiva (LC 123/2006)`,
    },
    {
      label: 'INSS sobre Pró-labore (11%)',
      amount: inssProLabore,
      note: `Calculado sobre pró-labore de R$ ${proLabore.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    },
  ];

  if (cppAnexoIV > 0) {
    items.push({
      label: 'INSS Patronal — CPP Anexo IV (20%)',
      amount: cppAnexoIV,
      note: 'No Anexo IV, a CPP é paga à parte sobre o pró-labore/folha',
    });
  }

  if (irpfProLabore > 0) {
    items.push({
      label: 'IRPF sobre Pró-labore',
      amount: irpfProLabore,
      note: 'Retido na fonte sobre o pró-labore (lucro distribuído continua isento)',
    });
  }

  if (appliedAccountingFee > 0) {
    items.push({
      label: 'Honorário Contábil Mensal',
      amount: appliedAccountingFee,
      note: 'Valor estimado — ajustável conforme o porte da empresa',
    });
  }

  const monthlyTotal = items.reduce((acc, item) => acc + item.amount, 0);

  return {
    monthlyTotal,
    breakdown: {
      inss: inssProLabore + cppAnexoIV,
      irpf: irpfProLabore,
      das,
      iss: 0,
      cbs: 0,
      ibs: 0,
      accountingFee: appliedAccountingFee,
    },
    items,
    dasRate: simplesCalc.effectiveRate,
    anexoUsed: anexo,
    isFatorROptimized,
  };
}

function buildSimplesScenario(
  input: SimulationInput,
  profile: ActivityProfile,
  annualRevenue: number,
): ScenarioResult {
  const eligible = annualRevenue <= TAX_CONFIG.simplesAnnualLimit;
  const minProLabore = Math.min(TAX_CONFIG.minimumWage, Math.max(0, input.monthlyRevenue));
  const accountingFee = Math.max(0, input.accountingFeeMonthly);

  let chosen = buildSimplesOption(
    input.monthlyRevenue,
    annualRevenue,
    profile.simplesAnexo,
    minProLabore,
    accountingFee,
    input.includeAccountingFee,
    false,
  );

  let fatorRSavingNote: string | undefined;

  if (profile.usesFatorR && profile.simplesAnexo === 'V') {
    const fatorRProLabore = Math.max(minProLabore, input.monthlyRevenue * 0.28);
    const fatorROption = buildSimplesOption(
      input.monthlyRevenue,
      annualRevenue,
      'III',
      fatorRProLabore,
      accountingFee,
      input.includeAccountingFee,
      true,
    );

    if (fatorROption.monthlyTotal < chosen.monthlyTotal) {
      const diff = chosen.monthlyTotal - fatorROption.monthlyTotal;
      fatorRSavingNote = `Fator R ativado automaticamente: pró-labore de 28% reduz o custo em R$ ${diff.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mês frente ao Anexo V.`;
      chosen = fatorROption;
    }
  }

  const effectiveRate = input.monthlyRevenue > 0 ? chosen.monthlyTotal / input.monthlyRevenue : 0;

  const highlights = [
    `Enquadramento no Anexo ${chosen.anexoUsed} com guia única (DAS) de ${(chosen.dasRate * 100).toFixed(2).replace('.', ',')}%`,
    'Lucro líquido distribuído ao sócio é isento de IRPF (mantendo escrituração contábil)',
    fatorRSavingNote ?? 'Separação patrimonial entre pessoa física e jurídica (SLU / LTDA)',
  ];

  return {
    id: 'simples',
    title: 'Simples Nacional (Abrir CNPJ)',
    shortTitle: 'Simples Nacional',
    subtitle: chosen.isFatorROptimized
      ? 'Anexo III otimizado via Fator R (28%)'
      : `Anexo ${chosen.anexoUsed} — Tributação unificada`,
    eligible,
    ineligibleReason: eligible
      ? undefined
      : 'Faturamento anual excede o limite de R$ 4,8 milhões do Simples Nacional (avaliar Lucro Presumido).',
    monthlyTotal: chosen.monthlyTotal,
    annualTotal: chosen.monthlyTotal * 12,
    effectiveRate,
    monthlyNet: Math.max(0, input.monthlyRevenue - chosen.monthlyTotal),
    breakdown: chosen.breakdown,
    items: chosen.items,
    highlights,
    badge: chosen.isFatorROptimized ? 'Otimizado Fator R' : `Anexo ${chosen.anexoUsed}`,
  };
}

export function runSimulation(input: SimulationInput): SimulationResult {
  const profile = getActivityProfile(input.activityId);
  const monthlyRevenue = Math.max(0, input.monthlyRevenue);
  const annualRevenue = monthlyRevenue * 12;
  const horizonCfg = TAX_CONFIG.horizons[input.horizon];
  const preset = TAX_CONFIG.meiPresets[input.meiPreset];

  const effectiveCbsRate = horizonCfg.cbsBaseRate * (1 - profile.ibsCbsReduction);
  const effectiveIbsRate = horizonCfg.ibsBaseRate * (1 - profile.ibsCbsReduction);
  const effectiveIbsCbsRate = effectiveCbsRate + effectiveIbsRate;

  const isNanoEligible = profile.allowsNano && annualRevenue < preset.nanoAnnualLimit;

  const scenarios: ScenarioResult[] = [];

  if (isNanoEligible) {
    scenarios.push(
      buildPfScenario(
        { ...input, monthlyRevenue },
        profile,
        effectiveCbsRate,
        effectiveIbsRate,
        true,
      ),
    );
  }

  const meiScenario = buildMeiScenario({ ...input, monthlyRevenue }, profile, annualRevenue);
  if (meiScenario.eligible) {
    scenarios.push(meiScenario);
  }

  const pfScenario = buildPfScenario(
    { ...input, monthlyRevenue },
    profile,
    effectiveCbsRate,
    effectiveIbsRate,
    false,
  );
  if (isNanoEligible) {
    pfScenario.badge = 'Dispensado nessa faixa';
    pfScenario.subtitle = 'Referência caso ultrapasse o teto do Nanoempreendedor';
  }
  scenarios.push(pfScenario);

  const simplesScenario = buildSimplesScenario({ ...input, monthlyRevenue }, profile, annualRevenue);
  scenarios.push(simplesScenario);

  const eligibleScenarios = scenarios.filter((s) => s.eligible);
  const bestScenario = [...eligibleScenarios].sort((a, b) => a.monthlyTotal - b.monthlyTotal)[0];

  const monthlySavingsVsPf = Math.max(0, pfScenario.monthlyTotal - bestScenario.monthlyTotal);
  const annualSavingsVsPf = monthlySavingsVsPf * 12;

  let recommendationHeadline = '';
  let recommendationSummary = '';

  if (!simplesScenario.eligible) {
    recommendationHeadline =
      'Faturamento excede o teto do Simples Nacional (avaliar Lucro Presumido ou Real)';
    recommendationSummary =
      'Com receita anual acima de R$ 4,8 milhões, a empresa não pode optar pelo Simples Nacional. Nessa faixa, manter a operação na Pessoa Física tende a ser muito onerosa — vale estruturar um planejamento em Lucro Presumido ou Lucro Real com nossa equipe.';
  } else if (bestScenario.id === 'mei') {
    recommendationHeadline = 'Abrir um MEI é o caminho mais econômico neste momento';
    recommendationSummary =
      'Sua atividade e seu faturamento se enquadram no MEI, garantindo guia mensal fixa reduzida e dispensa da cobrança padrão de IBS/CBS do CNPJ Técnico.';
  } else if (bestScenario.id === 'nano') {
    recommendationHeadline = 'Você se enquadra como Nanoempreendedor (dispensado do CNPJ Técnico)';
    recommendationSummary =
      'Nessa faixa de faturamento e atividade, você fica isento de IBS/CBS e dispensado do CNPJ Técnico. Vale acompanhar o faturamento acumulado para planejar a migração antes de cruzar o teto.';
  } else if (bestScenario.id === 'simples') {
    recommendationHeadline = 'Abrir uma empresa no Simples Nacional compensa mais que o CNPJ Técnico';
    recommendationSummary =
      'Mesmo somando pró-labore, INSS e honorários contábeis, o Simples Nacional entrega uma carga tributária total menor do que acumular IRPF, INSS autônomo e IBS/CBS na Pessoa Física.';
  } else {
    recommendationHeadline = 'Manter Pessoa Física com CNPJ Técnico sai mais em conta nesta faixa';
    recommendationSummary =
      'Para este faturamento e perfil de despesas dedutíveis, o custo fixo de manter uma empresa no Simples Nacional supera os tributos na Pessoa Física. Reavalie se o faturamento crescer.';
  }

  return {
    input: { ...input, monthlyRevenue },
    profile,
    annualRevenue,
    effectiveCbsRate,
    effectiveIbsRate,
    effectiveIbsCbsRate,
    scenarios,
    eligibleScenarios,
    bestScenario,
    pfScenario,
    simplesScenario,
    monthlySavingsVsPf,
    annualSavingsVsPf,
    recommendationHeadline,
    recommendationSummary,
  };
}

export { ACTIVITY_PROFILES };
