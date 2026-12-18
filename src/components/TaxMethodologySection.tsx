import { useState } from 'react';
import {
  Briefcase,
  Calculator,
  ChevronDown,
  ChevronUp,
  Landmark,
  Receipt,
  Scale,
  UserCheck,
} from 'lucide-react';
import { officeConfig } from '../config/officeConfig';
import { ACTIVITY_PROFILES, TAX_CONFIG } from '../config/taxConfig';
import { formatCurrency, formatPercent } from '../utils/format';

type SimplesAnexoKey = 'I' | 'III' | 'IV' | 'V';

const ANEXO_META: Record<SimplesAnexoKey, { title: string; appliesTo: string }> = {
  I: {
    title: 'Anexo I',
    appliesTo: 'Comércio e venda de mercadorias',
  },
  III: {
    title: 'Anexo III',
    appliesTo: 'Serviços gerais, Educação ou migrados do Anexo V via Fator R (≥ 28%)',
  },
  IV: {
    title: 'Anexo IV',
    appliesTo: 'Advocacia (CPP patronal de 20% paga à parte sobre o pró-labore)',
  },
  V: {
    title: 'Anexo V',
    appliesTo: 'Saúde e profissões regulamentadas quando o Fator R não reduz o custo total',
  },
};

const SCENARIO_MATRIX = [
  {
    item: 'IRPF (Carnê-Leão / Pró-labore)',
    nano: 'Sim (até 27,5%)',
    mei: 'Não',
    pf: 'Sim (até 27,5%)',
    simples: 'Só se pró-labore > R$ 5 mil',
  },
  {
    item: 'INSS',
    nano: '20% (PF) ou 11% (PJ) até o teto',
    mei: '5% do SM (no DAS)',
    pf: '20% (PF) ou 11% (PJ) até o teto',
    simples: '11% pró-labore (+20% CPP no Anexo IV)',
  },
  {
    item: 'ISS',
    nano: 'Em 2027 (serviços)',
    mei: 'R$ 5,00 fixo (no DAS)',
    pf: 'Em 2027 (serviços)',
    simples: 'Incluso no DAS',
  },
  {
    item: 'CBS + IBS (IVA Dual)',
    nano: 'Isento',
    mei: 'Isento',
    pf: 'Sim (10,5% em 2027 / 26,5% em 2033, com redutores)',
    simples: 'Não somado à parte',
  },
  {
    item: 'DAS (Guia Única)',
    nano: 'Não',
    mei: `Fixo (${formatCurrency(TAX_CONFIG.meiMonthlyDas.comercio)} ou ${formatCurrency(TAX_CONFIG.meiMonthlyDas.servicos)})`,
    pf: 'Não',
    simples: 'Progressivo (Anexos I, III, IV ou V)',
  },
  {
    item: 'Honorário Contábil (Tarifa)',
    nano: 'Não',
    mei: 'Não',
    pf: 'Não',
    simples: `Opcional (padrão ${formatCurrency(officeConfig.defaultMonthlyAccountingFee)}/mês)`,
  },
];

export function TaxMethodologySection() {
  const [selectedAnexo, setSelectedAnexo] = useState<SimplesAnexoKey>('III');
  const [showIrpfTable, setShowIrpfTable] = useState<boolean>(false);
  const [showSimplesTable, setShowSimplesTable] = useState<boolean>(false);

  const horizon2027 = TAX_CONFIG.horizons['2027'];
  const horizon2033 = TAX_CONFIG.horizons['2033'];
  const inssMei = TAX_CONFIG.minimumWage * 0.05;
  const simplesBrackets = TAX_CONFIG.simplesTables[selectedAnexo];

  return (
    <section
      id="impostos"
      className="scroll-mt-20 border-t border-cinza-150 bg-cinza-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Cabeçalho da seção */}
        <div className="max-w-[66ch]">
          <p className="rotulo text-azul-700">Metodologia e transparência</p>
          <h2 className="titulo-2 mt-2 text-azul-800">
            Entenda cada imposto, tarifa e fórmula do simulador
          </h2>
          <p className="texto-grande mt-3 text-cinza-600">
            Veja exatamente o que compõe o cálculo mensal em cada regime tributário,
            quais alíquotas e deduções são aplicadas e quando cada tributo entra na conta.
          </p>
        </div>

        {/* Parâmetros-base de referência */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-cinza-150 bg-cinza-0 px-4 py-3.5">
            <p className="legenda text-cinza-500">Salário mínimo ({TAX_CONFIG.referenceYearLabel})</p>
            <p className="num-tabular mt-1 text-lg font-bold text-azul-800">
              {formatCurrency(TAX_CONFIG.minimumWage)}
            </p>
          </div>
          <div className="rounded-xl border border-cinza-150 bg-cinza-0 px-4 py-3.5">
            <p className="legenda text-cinza-500">Teto previdenciário (INSS)</p>
            <p className="num-tabular mt-1 text-lg font-bold text-azul-800">
              {formatCurrency(TAX_CONFIG.inssCeiling)}
            </p>
          </div>
          <div className="rounded-xl border border-cinza-150 bg-cinza-0 px-4 py-3.5">
            <p className="legenda text-cinza-500">Isenção total IRPF (Lei 15.270/25)</p>
            <p className="num-tabular mt-1 text-lg font-bold text-azul-800">
              Até {formatCurrency(TAX_CONFIG.irpf.fullExemptionGrossLimit)}/mês
            </p>
          </div>
          <div className="rounded-xl border border-cinza-150 bg-cinza-0 px-4 py-3.5">
            <p className="legenda text-cinza-500">Limite anual Simples Nacional</p>
            <p className="num-tabular mt-1 text-lg font-bold text-azul-800">
              {formatCurrency(TAX_CONFIG.simplesAnnualLimit)}
            </p>
          </div>
        </div>

        {/* Bloco 1 — Pessoa Física */}
        <div className="mt-12">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-azul-100 text-azul-800">
              <UserCheck className="h-4 w-4" />
            </span>
            <div>
              <h3 className="titulo-3 text-azul-800">
                1. Tributos na Pessoa Física (Nanoempreendedor e PF + CNPJ Técnico)
              </h3>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {/* IRPF */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    IRPF Mensal (Carnê-Leão)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Lei nº 15.270/2025 · Tabela progressiva 2026
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  0% a 27,5%
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Base de cálculo:</strong>{' '}
                  faturamento mensal menos despesas dedutíveis do Livro Caixa.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Isenção total:</strong>{' '}
                  rendimento tributável até{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.irpf.fullExemptionGrossLimit)}/mês
                  </span>{' '}
                  paga R$ 0,00.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Redução gradual:</strong>{' '}
                  entre {formatCurrency(TAX_CONFIG.irpf.fullExemptionGrossLimit)} e{' '}
                  {formatCurrency(TAX_CONFIG.irpf.partialReductionGrossLimit)}/mês, aplica-se o
                  redutor de{' '}
                  <code className="rounded bg-cinza-100 px-1.5 py-0.5 text-xs text-cinza-800">
                    978,62 − (0,133145 × renda)
                  </code>
                  .
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Dedução automática:</strong>{' '}
                  usa o maior valor entre o INSS pago ou o desconto simplificado mensal de{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.irpf.simplifiedMonthlyDiscount)}
                  </span>
                  .
                </li>
              </ul>

              <button
                type="button"
                aria-expanded={showIrpfTable}
                onClick={() => setShowIrpfTable((v) => !v)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-azul-700 hover:text-azul-900 no-print"
              >
                {showIrpfTable ? (
                  <>
                    Ocultar faixas do IRPF 2026 <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Ver faixas da tabela do IRPF 2026 <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>

              {showIrpfTable && (
                <div className="mt-3 overflow-x-auto rounded-lg border border-cinza-150">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cinza-150 bg-cinza-50 text-cinza-600">
                        <th className="px-3 py-2 font-semibold">Base mensal</th>
                        <th className="px-3 py-2 text-right font-semibold">Alíquota</th>
                        <th className="px-3 py-2 text-right font-semibold">Dedução</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cinza-100 text-cinza-700">
                      {TAX_CONFIG.irpf.brackets.map((b, idx) => {
                        const prevMax =
                          idx === 0 ? 0 : TAX_CONFIG.irpf.brackets[idx - 1].maxBase;
                        const rangeLabel =
                          b.maxBase === Infinity
                            ? `Acima de ${formatCurrency(prevMax)}`
                            : idx === 0
                              ? `Até ${formatCurrency(b.maxBase)}`
                              : `${formatCurrency(prevMax + 0.01)} a ${formatCurrency(b.maxBase)}`;
                        return (
                          <tr key={idx}>
                            <td className="num-tabular px-3 py-2">{rangeLabel}</td>
                            <td className="num-tabular px-3 py-2 text-right font-medium">
                              {formatPercent(b.rate, 1)}
                            </td>
                            <td className="num-tabular px-3 py-2 text-right">
                              {formatCurrency(b.deduction)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            {/* INSS Autônomo */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    INSS Autônomo (Contribuinte Individual)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Previdência Social obrigatória no CPF
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  11% ou 20%
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Clientes Pessoa Física (20%):</strong>{' '}
                  alíquota padrão do contribuinte individual sobre o rendimento líquido do Livro Caixa.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Clientes Empresas / PJ (11%):</strong>{' '}
                  quando o serviço é prestado a pessoas jurídicas, a empresa tomadora retém 11% na
                  fonte (e assume a cota patronal).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Teto de contribuição:</strong>{' '}
                  a base de cálculo é limitada a{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.inssCeiling)}/mês
                  </span>
                  , gerando teto mensal de{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.inssCeiling * TAX_CONFIG.inssAutonomoRate)}
                  </span>{' '}
                  (20%) ou{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.inssCeiling * TAX_CONFIG.inssAutonomoPjRate)}
                  </span>{' '}
                  (11%).
                </li>
              </ul>
            </article>

            {/* ISS Autônomo */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    ISS Autônomo (Imposto Municipal)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Imposto Sobre Serviços · Apenas transição 2027
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  2% a 5%
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Fórmula:</strong>{' '}
                  <code className="rounded bg-cinza-100 px-1.5 py-0.5 text-xs text-cinza-800">
                    Faturamento mensal × alíquota de ISS
                  </code>{' '}
                  (padrão de 2% no simulador, ajustável nos parâmetros avançados).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Quem paga:</strong>{' '}
                  atividades de prestação de serviços (não incide sobre <strong>Comércio</strong>).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Transição vs. Pleno:</strong>{' '}
                  cobrado no horizonte <strong>2027</strong> e zerado em <strong>2033</strong>,
                  quando será integralmente substituído pelo IBS.
                </li>
              </ul>
            </article>

            {/* CBS e IBS */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    CBS e IBS (IVA Dual — Reforma Tributária)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    LC nº 214/2025 · Somente no PF + CNPJ Técnico
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  10,5% ou 26,5%
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">2027 (Transição):</strong>{' '}
                  CBS {formatPercent(horizon2027.cbsBaseRate, 1)} (federal) + IBS{' '}
                  {formatPercent(horizon2027.ibsBaseRate, 1)} (teste) ={' '}
                  <strong className="text-cinza-900">
                    {formatPercent(horizon2027.fullIbsCbsRate, 1)}
                  </strong>{' '}
                  cheia.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">2033 (Pleno):</strong>{' '}
                  CBS {formatPercent(horizon2033.cbsBaseRate, 1)} + IBS{' '}
                  {formatPercent(horizon2033.ibsBaseRate, 1)} ={' '}
                  <strong className="text-cinza-900">
                    {formatPercent(horizon2033.fullIbsCbsRate, 1)}
                  </strong>{' '}
                  cheia (extinguindo o ISS).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Dispensa:</strong>{' '}
                  o <strong>Nanoempreendedor</strong> (receita anual abaixo de 50% do teto MEI) e o{' '}
                  <strong>MEI</strong> ficam isentos da cobrança padrão de IBS/CBS.
                </li>
              </ul>

              <div className="mt-4 rounded-lg border border-cinza-150 bg-cinza-50 p-3">
                <p className="text-xs font-semibold text-cinza-800">
                  Redutores por atividade aplicados no cálculo:
                </p>
                <div className="mt-2 grid gap-1.5 text-xs text-cinza-700 sm:grid-cols-2">
                  {ACTIVITY_PROFILES.map((p) => {
                    const eff2027 = horizon2027.fullIbsCbsRate * (1 - p.ibsCbsReduction);
                    const eff2033 = horizon2033.fullIbsCbsRate * (1 - p.ibsCbsReduction);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded bg-cinza-0 px-2.5 py-1.5 border border-cinza-150"
                      >
                        <span className="font-medium text-cinza-900">{p.shortLabel}</span>
                        <span className="num-tabular text-cinza-600">
                          {p.ibsCbsReduction > 0
                            ? `−${Math.round(p.ibsCbsReduction * 100)}% (${formatPercent(eff2027, 2)} / ${formatPercent(eff2033, 2)})`
                            : `Cheia (${formatPercent(eff2027, 2)} / ${formatPercent(eff2033, 2)})`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Bloco 2 — MEI e Simples Nacional */}
        <div className="mt-12">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-azul-100 text-azul-800">
              <Briefcase className="h-4 w-4" />
            </span>
            <div>
              <h3 className="titulo-3 text-azul-800">
                2. Tributos e Tarifas na Pessoa Jurídica (MEI e Simples Nacional)
              </h3>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {/* DAS-MEI */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    DAS-MEI Mensal (Guia Fixa)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Microempreendedor Individual · Valor fixo independente do faturamento
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-verde-50 px-2.5 py-1 text-xs font-semibold text-verde-700">
                  Fixo mensal
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Composição previdenciária:</strong>{' '}
                  5% do salário mínimo ({formatCurrency(inssMei)} de INSS).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Serviços / Educação:</strong>{' '}
                  {formatCurrency(inssMei)} + R$ 5,00 (ISS) ={' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.meiMonthlyDas.servicos)}/mês
                  </span>
                  .
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Comércio:</strong>{' '}
                  {formatCurrency(inssMei)} + R$ 1,00 (ICMS) ={' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(TAX_CONFIG.meiMonthlyDas.comercio)}/mês
                  </span>
                  .
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Elegibilidade:</strong>{' '}
                  vedado a profissões regulamentadas (saúde, engenharia, advocacia, etc.) e
                  limitado ao teto anual escolhido (R$ 81 mil vigente ou R$ 110 mil na projeção 2027).
                </li>
              </ul>
            </article>

            {/* DAS Simples Nacional + Fator R */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    DAS Simples Nacional + Otimização Fator R
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    LC nº 123/2006 · Alíquota efetiva progressiva por Anexo
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  Anexos I, III, IV e V
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Fórmula da alíquota efetiva:</strong>{' '}
                  <code className="rounded bg-cinza-100 px-1.5 py-0.5 text-xs text-cinza-800">
                    (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12
                  </code>
                  , onde RBT12 é a receita bruta anualizada (12 × faturamento mensal).
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Fator R automático (28%):</strong>{' '}
                  para <strong>Saúde</strong> e <strong>Profissões regulamentadas</strong> (Anexo V),
                  o simulador testa automaticamente elevar o pró-labore para 28% do faturamento para
                  migrar ao <strong>Anexo III</strong> (a partir de 6%) e ativa a troca sempre que o
                  custo total mensal ficar menor.
                </li>
              </ul>

              <button
                type="button"
                aria-expanded={showSimplesTable}
                onClick={() => setShowSimplesTable((v) => !v)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-azul-700 hover:text-azul-900 no-print"
              >
                {showSimplesTable ? (
                  <>
                    Ocultar tabelas dos Anexos do Simples <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Consultar faixas dos Anexos I, III, IV e V <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>

              {showSimplesTable && (
                <div className="mt-3">
                  <div className="flex flex-wrap gap-1.5 no-print">
                    {(['I', 'III', 'IV', 'V'] as SimplesAnexoKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={selectedAnexo === key}
                        onClick={() => setSelectedAnexo(key)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          selectedAnexo === key
                            ? 'bg-azul-800 text-cinza-0'
                            : 'bg-cinza-100 text-cinza-700 hover:bg-cinza-200'
                        }`}
                      >
                        {ANEXO_META[key].title}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-cinza-600">
                    {ANEXO_META[selectedAnexo].appliesTo}
                  </p>
                  <div className="mt-2 overflow-x-auto rounded-lg border border-cinza-150">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-cinza-150 bg-cinza-50 text-cinza-600">
                          <th className="px-3 py-2 font-semibold">Faixa (RBT12)</th>
                          <th className="px-3 py-2 text-right font-semibold">Alíquota nominal</th>
                          <th className="px-3 py-2 text-right font-semibold">Parcela a deduzir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cinza-100 text-cinza-700">
                        {simplesBrackets.map((b, idx) => (
                          <tr key={idx}>
                            <td className="num-tabular px-3 py-2">
                              {idx + 1}ª — Até {formatCurrency(b.maxAnnualRevenue)}
                            </td>
                            <td className="num-tabular px-3 py-2 text-right font-medium">
                              {formatPercent(b.nominalRate, 1)}
                            </td>
                            <td className="num-tabular px-3 py-2 text-right">
                              {formatCurrency(b.deduction)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </article>

            {/* Encargos sobre Pró-labore */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    Encargos sobre Pró-labore (INSS, CPP e IRPF)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Remuneração obrigatória do sócio-administrador no Simples
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-azul-50 px-2.5 py-1 text-xs font-semibold text-azul-800">
                  11% (+20% Anexo IV)
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">INSS sobre Pró-labore (11%):</strong>{' '}
                  calculado sobre 1 salário mínimo ({formatCurrency(TAX_CONFIG.minimumWage)}) ou
                  sobre 28% do faturamento quando o Fator R é ativado, limitado ao teto de{' '}
                  {formatCurrency(TAX_CONFIG.inssCeiling)}.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">INSS Patronal — CPP Anexo IV (20%):</strong>{' '}
                  incide <strong>exclusivamente no Anexo IV (Advocacia)</strong> sobre o valor total do
                  pró-labore, pois nesse anexo a CPP não está inclusa na guia DAS.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">IRPF sobre Pró-labore:</strong>{' '}
                  segue a mesma tabela de 2026 (deduzindo o INSS de 11%) e só gera imposto quando o
                  pró-labore supera {formatCurrency(TAX_CONFIG.irpf.fullExemptionGrossLimit)}/mês.
                  O restante retirado como <strong>lucro distribuído é isento</strong> com escrituração
                  contábil regular.
                </li>
              </ul>
            </article>

            {/* Honorário Contábil */}
            <article className="rounded-2xl border border-cinza-150 bg-cinza-0 p-6 print-break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-cinza-900">
                    Honorário Contábil Mensal (Tarifa Operacional)
                  </h4>
                  <p className="legenda mt-0.5 text-cinza-500">
                    Único custo não tributário considerado na comparação
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-amarelo-50 px-2.5 py-1 text-xs font-semibold text-amarelo-700">
                  Editável / Opcional
                </span>
              </div>

              <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
                <li>
                  <strong className="font-semibold text-cinza-900">Onde entra:</strong>{' '}
                  somado apenas ao cenário <strong>Simples Nacional</strong>, pois empresas (ME / SLU)
                  exigem escrituração contábil para distribuir lucros isentos de IRPF.
                </li>
                <li>
                  <strong className="font-semibold text-cinza-900">Valor padrão:</strong>{' '}
                  <span className="num-tabular font-semibold text-cinza-900">
                    {formatCurrency(officeConfig.defaultMonthlyAccountingFee)}/mês
                  </span>
                  , totalmente ajustável ou desativável nos ajustes avançados do simulador para
                  comparar apenas os tributos puros.
                </li>
              </ul>

              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-azul-150 bg-azul-50 p-3 text-xs text-azul-900">
                <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-azul-700" />
                <p>
                  <strong>Alíquota efetiva exibida nos cards:</strong> é sempre o total mensal
                  (tributos + honorário contábil, quando ativo) dividido pelo faturamento bruto mensal.
                </p>
              </div>
            </article>
          </div>
        </div>

        {/* Bloco 3 — Matriz resumo por cenário */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-cinza-150 bg-cinza-0 print-break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cinza-150 bg-cinza-50 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Scale className="h-4 w-4 text-azul-700" />
              <h3 className="titulo-3 text-azul-800">
                Resumo: o que entra na conta de cada cenário
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs text-cinza-500">
              <span className="inline-flex items-center gap-1">
                <Landmark className="h-3.5 w-3.5 text-azul-700" />
                Tributos federais, estaduais e municipais
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <Receipt className="h-3.5 w-3.5 text-azul-700" />
                Base {TAX_CONFIG.referenceYearLabel}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-cinza-150 bg-cinza-0 rotulo text-cinza-600">
                  <th className="px-6 py-3.5 font-semibold">Imposto / Tarifa</th>
                  <th className="px-4 py-3.5 font-semibold">Nanoempreendedor</th>
                  <th className="px-4 py-3.5 font-semibold">MEI</th>
                  <th className="px-4 py-3.5 font-semibold">PF + CNPJ Técnico</th>
                  <th className="px-6 py-3.5 font-semibold text-azul-800">Simples Nacional</th>
                </tr>
              </thead>
              <tbody className="texto-pequeno divide-y divide-cinza-100 text-cinza-700">
                {SCENARIO_MATRIX.map((row) => (
                  <tr key={row.item}>
                    <td className="px-6 py-3.5 font-semibold text-cinza-900">{row.item}</td>
                    <td className="px-4 py-3.5">{row.nano}</td>
                    <td className="px-4 py-3.5">{row.mei}</td>
                    <td className="px-4 py-3.5">{row.pf}</td>
                    <td className="px-6 py-3.5 font-medium text-azul-900">{row.simples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
