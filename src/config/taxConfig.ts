/**
 * Parâmetros e Tabelas Tributárias (Base 2026 / Transição 2027 / Pleno 2033)
 * -------------------------------------------------------------------------
 * Centralize aqui qualquer atualização futura de salário mínimo, teto do INSS,
 * tabela do IRPF, alíquotas de IBS/CBS ou tetos do MEI e Nanoempreendedor.
 */

export type TaxHorizon = '2027' | '2033';
export type MeiLimitPreset = 'vigente' | 'projecao_2027';

export type ActivityProfileId =
  | 'saude'
  | 'regulamentada_geral'
  | 'advocacia'
  | 'servicos_gerais'
  | 'educacao'
  | 'comercio';

export interface SimplesBracket {
  maxAnnualRevenue: number;
  nominalRate: number;
  deduction: number;
}

export interface IrpfBracket {
  maxBase: number;
  rate: number;
  deduction: number;
}

export interface ActivityProfile {
  id: ActivityProfileId;
  label: string;
  shortLabel: string;
  examples: string;
  /** Profissões regulamentadas são vedadas ao MEI e, portanto, ao Nanoempreendedor */
  allowsMei: boolean;
  allowsNano: boolean;
  /** Redução sobre a alíquota padrão de IBS/CBS (LC 214/2025) */
  ibsCbsReduction: number;
  /** Anexo padrão no Simples Nacional */
  simplesAnexo: 'I' | 'III' | 'IV' | 'V';
  /** Permite migrar do Anexo V para o Anexo III quando Fator R >= 28% */
  usesFatorR: boolean;
  /** Se incide ISS na prestação de serviço (false para comércio) */
  hasIss: boolean;
  /** DAS-MEI mensal se elegível */
  meiType: 'servicos' | 'comercio' | null;
}

export const TAX_CONFIG = {
  referenceYearLabel: '2026/2027',
  minimumWage: 1621.0,
  inssCeiling: 8475.55,
  inssAutonomoRate: 0.2,
  inssAutonomoPjRate: 0.11,
  inssProLaboreRate: 0.11,
  inssAnexoIVPatronalRate: 0.2,

  /** Limite anual do Simples Nacional (LC 123/2006) */
  simplesAnnualLimit: 4_800_000,

  /** Limites selecionáveis para MEI e Nanoempreendedor (50% do MEI) */
  meiPresets: {
    vigente: {
      label: 'Lei vigente (MEI R$ 81 mil / Nano R$ 40,5 mil)',
      shortLabel: 'Lei vigente (R$ 81 mil)',
      meiAnnualLimit: 81_000,
      nanoAnnualLimit: 40_500,
    },
    projecao_2027: {
      label: 'Projeção 2027 (MEI R$ 110 mil / Nano R$ 55 mil)',
      shortLabel: 'Projeção 2027 (R$ 110 mil)',
      meiAnnualLimit: 110_000,
      nanoAnnualLimit: 55_000,
    },
  } satisfies Record<
    MeiLimitPreset,
    {
      label: string;
      shortLabel: string;
      meiAnnualLimit: number;
      nanoAnnualLimit: number;
    }
  >,

  /** DAS-MEI mensal estimado com SM 2026 (5% SM + ISS ou ICMS) */
  meiMonthlyDas: {
    servicos: 1621.0 * 0.05 + 5.0, // R$ 86,05
    comercio: 1621.0 * 0.05 + 1.0, // R$ 82,05
  },

  /** Horizontes da Reforma Tributária (IBS + CBS) */
  horizons: {
    '2027': {
      label: '2027 (Transição)',
      description: 'Início do CNPJ Técnico: CBS (10,4%) + IBS teste (0,1%) = 10,5% cheia, mantendo o ISS vigente.',
      cbsBaseRate: 0.104,
      ibsBaseRate: 0.001,
      fullIbsCbsRate: 0.105,
      issActive: true,
    },
    '2033': {
      label: '2033 (Pleno)',
      description: 'Implantação plena estimada do IVA Dual (CBS 8,8% + IBS 17,7% ≈ 26,5%), com extinção do ISS.',
      cbsBaseRate: 0.088,
      ibsBaseRate: 0.177,
      fullIbsCbsRate: 0.265,
      issActive: false,
    },
  } satisfies Record<
    TaxHorizon,
    {
      label: string;
      description: string;
      cbsBaseRate: number;
      ibsBaseRate: number;
      fullIbsCbsRate: number;
      issActive: boolean;
    }
  >,

  /** IRPF 2026 (Lei nº 15.270/2025) */
  irpf: {
    simplifiedMonthlyDiscount: 607.2,
    fullExemptionGrossLimit: 5000.0,
    partialReductionGrossLimit: 7350.0,
    reductionConstant: 978.62,
    reductionSlope: 0.133145,
    brackets: [
      { maxBase: 2428.8, rate: 0, deduction: 0 },
      { maxBase: 2826.65, rate: 0.075, deduction: 182.16 },
      { maxBase: 3751.05, rate: 0.15, deduction: 394.16 },
      { maxBase: 4664.68, rate: 0.225, deduction: 675.49 },
      { maxBase: Infinity, rate: 0.275, deduction: 908.73 },
    ] as IrpfBracket[],
  },

  /** Tabelas progressivas do Simples Nacional (LC 123/2006) */
  simplesTables: {
    I: [
      { maxAnnualRevenue: 180_000, nominalRate: 0.04, deduction: 0 },
      { maxAnnualRevenue: 360_000, nominalRate: 0.073, deduction: 5_940 },
      { maxAnnualRevenue: 720_000, nominalRate: 0.095, deduction: 13_860 },
      { maxAnnualRevenue: 1_800_000, nominalRate: 0.107, deduction: 22_500 },
      { maxAnnualRevenue: 3_600_000, nominalRate: 0.143, deduction: 87_300 },
      { maxAnnualRevenue: 4_800_000, nominalRate: 0.19, deduction: 378_000 },
    ],
    III: [
      { maxAnnualRevenue: 180_000, nominalRate: 0.06, deduction: 0 },
      { maxAnnualRevenue: 360_000, nominalRate: 0.112, deduction: 9_360 },
      { maxAnnualRevenue: 720_000, nominalRate: 0.135, deduction: 17_640 },
      { maxAnnualRevenue: 1_800_000, nominalRate: 0.16, deduction: 35_640 },
      { maxAnnualRevenue: 3_600_000, nominalRate: 0.21, deduction: 125_640 },
      { maxAnnualRevenue: 4_800_000, nominalRate: 0.33, deduction: 648_000 },
    ],
    IV: [
      { maxAnnualRevenue: 180_000, nominalRate: 0.045, deduction: 0 },
      { maxAnnualRevenue: 360_000, nominalRate: 0.09, deduction: 8_100 },
      { maxAnnualRevenue: 720_000, nominalRate: 0.102, deduction: 12_420 },
      { maxAnnualRevenue: 1_800_000, nominalRate: 0.14, deduction: 39_780 },
      { maxAnnualRevenue: 3_600_000, nominalRate: 0.22, deduction: 183_780 },
      { maxAnnualRevenue: 4_800_000, nominalRate: 0.33, deduction: 828_000 },
    ],
    V: [
      { maxAnnualRevenue: 180_000, nominalRate: 0.155, deduction: 0 },
      { maxAnnualRevenue: 360_000, nominalRate: 0.18, deduction: 4_500 },
      { maxAnnualRevenue: 720_000, nominalRate: 0.195, deduction: 9_900 },
      { maxAnnualRevenue: 1_800_000, nominalRate: 0.205, deduction: 17_100 },
      { maxAnnualRevenue: 3_600_000, nominalRate: 0.23, deduction: 62_100 },
      { maxAnnualRevenue: 4_800_000, nominalRate: 0.305, deduction: 540_000 },
    ],
  } satisfies Record<'I' | 'III' | 'IV' | 'V', SimplesBracket[]>,
} as const;

export const ACTIVITY_PROFILES: ActivityProfile[] = [
  {
    id: 'saude',
    label: 'Saúde (profissão regulamentada)',
    shortLabel: 'Saúde',
    examples: 'Médico, dentista, psicólogo, fisioterapeuta, nutricionista, fonoaudiólogo',
    allowsMei: false,
    allowsNano: false,
    ibsCbsReduction: 0.6,
    simplesAnexo: 'V',
    usesFatorR: true,
    hasIss: true,
    meiType: null,
  },
  {
    id: 'regulamentada_geral',
    label: 'Profissão regulamentada / intelectual',
    shortLabel: 'Regulamentada',
    examples: 'Engenheiro, arquiteto, contador, consultor, veterinário, economista',
    allowsMei: false,
    allowsNano: false,
    ibsCbsReduction: 0.3,
    simplesAnexo: 'V',
    usesFatorR: true,
    hasIss: true,
    meiType: null,
  },
  {
    id: 'advocacia',
    label: 'Advocacia (Anexo IV)',
    shortLabel: 'Advocacia',
    examples: 'Advogado autônomo ou sociedade unipessoal de advocacia',
    allowsMei: false,
    allowsNano: false,
    ibsCbsReduction: 0.3,
    simplesAnexo: 'IV',
    usesFatorR: false,
    hasIss: true,
    meiType: null,
  },
  {
    id: 'servicos_gerais',
    label: 'Serviços gerais, TI, marketing ou design',
    shortLabel: 'Serviços / TI',
    examples: 'Desenvolvedor, designer, social media, manutenção, fotógrafo, estética',
    allowsMei: true,
    allowsNano: true,
    ibsCbsReduction: 0,
    simplesAnexo: 'III',
    usesFatorR: false,
    hasIss: true,
    meiType: 'servicos',
  },
  {
    id: 'educacao',
    label: 'Educação, aulas particulares e cursos',
    shortLabel: 'Educação',
    examples: 'Professor particular, mentor, produtor de cursos livres, instrutor',
    allowsMei: true,
    allowsNano: true,
    ibsCbsReduction: 0.6,
    simplesAnexo: 'III',
    usesFatorR: false,
    hasIss: true,
    meiType: 'servicos',
  },
  {
    id: 'comercio',
    label: 'Comércio e vendas de produtos',
    shortLabel: 'Comércio',
    examples: 'Loja física, e-commerce, revenda de mercadorias, artesanato',
    allowsMei: true,
    allowsNano: true,
    ibsCbsReduction: 0,
    simplesAnexo: 'I',
    usesFatorR: false,
    hasIss: false,
    meiType: 'comercio',
  },
];

export function getActivityProfile(id: ActivityProfileId): ActivityProfile {
  return ACTIVITY_PROFILES.find((p) => p.id === id) ?? ACTIVITY_PROFILES[0];
}
