import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Info,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  SlidersHorizontal,
} from 'lucide-react';
import { officeConfig } from '../config/officeConfig';
import {
  ACTIVITY_PROFILES,
  TAX_CONFIG,
  type ActivityProfileId,
  type MeiLimitPreset,
  type TaxHorizon,
} from '../config/taxConfig';
import {
  runSimulation,
  type PfClientType,
  type ScenarioResult,
} from '../engine/taxEngine';
import { formatCurrency, formatPercent } from '../utils/format';
import { ComparisonTable } from './ComparisonTable';

interface SimulatorProps {
  activityId: ActivityProfileId;
  onChangeActivityId: (id: ActivityProfileId) => void;
  monthlyRevenue: number;
  onChangeMonthlyRevenue: (value: number) => void;
  meiPreset: MeiLimitPreset;
  onChangeMeiPreset: (preset: MeiLimitPreset) => void;
}

const QUICK_REVENUES = [3500, 6500, 10000, 15000, 25000];

export function Simulator({
  activityId,
  onChangeActivityId,
  monthlyRevenue,
  onChangeMonthlyRevenue,
  meiPreset,
  onChangeMeiPreset,
}: SimulatorProps) {
  const [horizon, setHorizon] = useState<TaxHorizon>('2027');
  const [pfClientType, setPfClientType] = useState<PfClientType>('pf');
  const [livroCaixaMonthly, setLivroCaixaMonthly] = useState<number>(0);
  const [issRatePercent, setIssRatePercent] = useState<number>(2);
  const [accountingFeeMonthly, setAccountingFeeMonthly] = useState<number>(
    officeConfig.defaultMonthlyAccountingFee,
  );
  const [includeAccountingFee, setIncludeAccountingFee] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [expandedScenarios, setExpandedScenarios] = useState<Record<string, boolean>>({});

  const result = useMemo(
    () =>
      runSimulation({
        monthlyRevenue,
        activityId,
        horizon,
        meiPreset,
        livroCaixaMonthly,
        issRate: issRatePercent / 100,
        accountingFeeMonthly,
        includeAccountingFee,
        pfClientType,
      }),
    [
      monthlyRevenue,
      activityId,
      horizon,
      meiPreset,
      livroCaixaMonthly,
      issRatePercent,
      accountingFeeMonthly,
      includeAccountingFee,
      pfClientType,
    ],
  );

  const toggleExpand = (id: string) => {
    setExpandedScenarios((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePrint = () => {
    const allExpanded: Record<string, boolean> = {};
    for (const s of result.scenarios) {
      allExpanded[s.id] = true;
    }
    setExpandedScenarios(allExpanded);
    setTimeout(() => window.print(), 120);
  };

  return (
    <section id="simulador" className="scroll-mt-20 bg-cinza-0 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[62ch]">
            <h2 className="titulo-2 text-azul-800">
              Simule quanto você paga por mês
            </h2>
            <p className="texto-grande mt-2.5 text-cinza-600">
              Ajuste sua atividade e o faturamento para comparar o CNPJ Técnico com o Simples Nacional, MEI e Nanoempreendedor.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-azul-200 bg-azul-0 px-4 py-2.5 text-sm font-semibold text-azul-900 transition-colors hover:bg-azul-100 no-print"
          >
            <Printer className="h-4 w-4 text-azul-700" />
            Imprimir ou salvar PDF
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Painel de Inputs */}
          <div className="min-w-0 space-y-6 rounded-2xl border border-cinza-150 bg-cinza-50 p-6 lg:col-span-5 lg:self-start print-break-inside-avoid">
            {/* Atividade */}
            <div>
              <label
                htmlFor="sim-activity"
                className="rotulo block text-cinza-900"
              >
                Perfil da atividade
              </label>
              <select
                id="sim-activity"
                value={activityId}
                onChange={(e) => onChangeActivityId(e.target.value as ActivityProfileId)}
                className="mt-2 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3.5 py-2.5 text-sm font-medium text-cinza-900 focus:border-azul-600 focus:outline-none"
              >
                {ACTIVITY_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <p className="legenda mt-1.5 text-cinza-600">
                Ex.: {result.profile.examples}.
              </p>
            </div>

            {/* Faturamento mensal */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sim-revenue"
                  className="rotulo text-cinza-900"
                >
                  Faturamento bruto mensal
                </label>
                <span className="legenda text-cinza-600">
                  Anual:{' '}
                  <strong className="num-tabular font-bold text-azul-800">
                    {formatCurrency(result.annualRevenue)}
                  </strong>
                </span>
              </div>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-sm font-bold text-cinza-500">
                  R$
                </span>
                <input
                  id="sim-revenue"
                  type="number"
                  min={500}
                  max={400000}
                  step={500}
                  value={monthlyRevenue}
                  onChange={(e) => onChangeMonthlyRevenue(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-cinza-200 bg-cinza-0 py-2.5 pl-10 pr-4 num-tabular text-lg font-bold text-cinza-900 focus:border-azul-600 focus:outline-none"
                />
              </div>

              <input
                type="range"
                min={1500}
                max={50000}
                step={500}
                value={Math.min(50000, monthlyRevenue)}
                onChange={(e) => onChangeMonthlyRevenue(Number(e.target.value))}
                aria-label="Faturamento mensal"
                className="cgm-range mt-3.5 w-full no-print"
              />

              <div className="mt-3 flex flex-wrap gap-1.5 no-print">
                {QUICK_REVENUES.map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={monthlyRevenue === val}
                    onClick={() => onChangeMonthlyRevenue(val)}
                    className={`rounded-lg border px-2.5 py-1 num-tabular text-xs font-bold transition-colors ${
                      monthlyRevenue === val
                        ? 'border-azul-600 bg-azul-600 text-cinza-0'
                        : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                    }`}
                  >
                    R$ {(val / 1000).toLocaleString('pt-BR')}k
                  </button>
                ))}
              </div>
            </div>

            {/* Horizonte 2027 vs 2033 */}
            <div>
              <span className="rotulo block text-cinza-900">
                Cenário da Reforma Tributária
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['2027', '2033'] as TaxHorizon[]).map((h) => {
                  const active = horizon === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setHorizon(h)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-azul-600 bg-azul-600 text-cinza-0'
                          : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                      }`}
                    >
                      {TAX_CONFIG.horizons[h].label}
                    </button>
                  );
                })}
              </div>
              <p className="legenda mt-1.5 text-cinza-600">
                {TAX_CONFIG.horizons[horizon].description}
              </p>
            </div>

            {/* Teto MEI / Nanoempreendedor */}
            <div>
              <span className="rotulo block text-cinza-900">
                Teto MEI e Nanoempreendedor (opcional)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['vigente', 'projecao_2027'] as MeiLimitPreset[]).map((presetKey) => {
                  const active = meiPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeMeiPreset(presetKey)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-azul-600 bg-azul-50 text-azul-900 ring-1 ring-azul-600'
                          : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                      }`}
                    >
                      {TAX_CONFIG.meiPresets[presetKey].shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="legenda mt-1.5 text-cinza-600">
                Nanoempreendedor corresponde a 50% do teto MEI:{' '}
                <strong className="num-tabular font-bold text-azul-800">
                  {formatCurrency(TAX_CONFIG.meiPresets[meiPreset].nanoAnnualLimit)}/ano
                </strong>
                .
              </p>
            </div>

            {/* Ajustes avançados */}
            <div className="border-t border-cinza-200 pt-4">
              <button
                type="button"
                aria-expanded={showAdvanced || livroCaixaMonthly > 0}
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between text-sm font-semibold text-azul-800 hover:text-azul-900 no-print"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-azul-600" />
                  Ajustes avançados (Livro Caixa, ISS, Honorário)
                </span>
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {(showAdvanced || livroCaixaMonthly > 0) && (
                <div className="mt-4 space-y-4">
                  <div>
                    <span className="rotulo block text-cinza-800">
                      INSS na Pessoa Física (tipo de tomador)
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={pfClientType === 'pf'}
                        onClick={() => setPfClientType('pf')}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          pfClientType === 'pf'
                            ? 'border-azul-600 bg-azul-600 text-cinza-0'
                            : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                        }`}
                      >
                        Clientes PF (20%)
                      </button>
                      <button
                        type="button"
                        aria-pressed={pfClientType === 'pj'}
                        onClick={() => setPfClientType('pj')}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          pfClientType === 'pj'
                            ? 'border-azul-600 bg-azul-600 text-cinza-0'
                            : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                        }`}
                      >
                        Empresas PJ (11%)
                      </button>
                    </div>
                    <p className="legenda mt-1 text-cinza-600">
                      Atendendo pessoas físicas, o autônomo recolhe 20% (teto R$ 1.695,11). Prestando para empresas/clínicas, há retenção de 11% (teto R$ 932,31).
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="sim-livro-caixa"
                      className="rotulo block text-cinza-800"
                    >
                      Despesas dedutíveis mensais no Livro Caixa PF (R$)
                    </label>
                    <input
                      id="sim-livro-caixa"
                      type="number"
                      min={0}
                      step={200}
                      value={livroCaixaMonthly}
                      onChange={(e) =>
                        setLivroCaixaMonthly(Math.max(0, Number(e.target.value)))
                      }
                      className="mt-1.5 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3 py-2 num-tabular text-sm font-bold text-cinza-900 focus:border-azul-600 focus:outline-none"
                    />
                    <p className="legenda mt-1 text-cinza-600">
                      Aluguel de consultório, energia, materiais e folha registrados no Carnê-Leão.
                    </p>
                  </div>

                  {result.profile.hasIss && TAX_CONFIG.horizons[horizon].issActive && (
                    <div>
                      <label
                        htmlFor="sim-iss"
                        className="rotulo block text-cinza-800"
                      >
                        Alíquota estimada de ISS autônomo (%)
                      </label>
                      <input
                        id="sim-iss"
                        type="number"
                        min={0}
                        max={5}
                        step={0.5}
                        value={issRatePercent}
                        onChange={(e) =>
                          setIssRatePercent(
                            Math.min(5, Math.max(0, Number(e.target.value))),
                          )
                        }
                        className="mt-1.5 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3 py-2 num-tabular text-sm font-bold text-cinza-900 focus:border-azul-600 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="sim-fee"
                        className="rotulo text-cinza-800"
                      >
                        Honorário contábil mensal no Simples (R$)
                      </label>
                      <label className="legenda inline-flex cursor-pointer items-center gap-1.5 text-cinza-600">
                        <input
                          type="checkbox"
                          checked={includeAccountingFee}
                          onChange={(e) => setIncludeAccountingFee(e.target.checked)}
                          className="rounded border-cinza-300 text-azul-600 focus:ring-azul-600"
                        />
                        Incluir na conta
                      </label>
                    </div>
                    <input
                      id="sim-fee"
                      type="number"
                      min={0}
                      step={50}
                      disabled={!includeAccountingFee}
                      value={accountingFeeMonthly}
                      onChange={(e) =>
                        setAccountingFeeMonthly(Math.max(0, Number(e.target.value)))
                      }
                      className="mt-1.5 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3 py-2 num-tabular text-sm font-bold text-cinza-900 disabled:bg-cinza-100 disabled:text-cinza-400 focus:border-azul-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabela comparativa ao lado dos controles */}
          <div className="min-w-0 lg:col-span-7">
            <ComparisonTable result={result} />
          </div>
        </div>

        {/* Blocos de resumo e detalhamento em largura total */}
        <div className="mt-8 space-y-6">
          {/* Card de Veredito — Azul da marca (#11326B) em largura total */}
          <div className="rounded-2xl bg-azul-800 p-6 sm:p-8 text-cinza-0 print-break-inside-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="rotulo text-azul-200">
                Melhor caminho estimado
              </p>
              <span className="legenda text-azul-200">
                {result.profile.shortLabel} · {TAX_CONFIG.horizons[horizon].label}
              </span>
            </div>

            <h3 className="titulo-2 mt-2.5 text-cinza-0">
              {result.recommendationHeadline}
            </h3>
            <p className="texto mt-2.5 max-w-[68ch] text-azul-100">
              {result.recommendationSummary}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-azul-700 bg-azul-900/40 p-5">
                <p className="legenda text-azul-200">
                  Custo mensal ({result.bestScenario.shortTitle})
                </p>
                <p className="numero mt-1.5 text-cinza-0">
                  {formatCurrency(result.bestScenario.monthlyTotal)}
                </p>
                <p className="legenda mt-1.5 text-azul-200">
                  Carga efetiva: {formatPercent(result.bestScenario.effectiveRate)}
                </p>
              </div>

              <div className="rounded-xl border border-azul-600/70 bg-azul-700/60 p-5">
                <p className="legenda text-azul-100">
                  Economia mensal frente à PF
                </p>
                <p className="numero mt-1.5 text-cinza-0">
                  {formatCurrency(result.monthlySavingsVsPf)}
                </p>
                <p className="legenda mt-1.5 text-azul-150">
                  Comparado ao CNPJ Técnico
                </p>
              </div>

              <div className="rounded-xl border border-azul-600/70 bg-azul-700/60 p-5">
                <p className="legenda text-azul-100">Economia anual estimada</p>
                <p className="numero mt-1.5 text-cinza-0">
                  {formatCurrency(result.annualSavingsVsPf)}
                </p>
                <p className="legenda mt-1.5 text-azul-150">
                  Em 12 meses de operação
                </p>
              </div>
            </div>
          </div>

          {/* Cards individuais com memória de cálculo */}
          <div className="grid gap-4 lg:grid-cols-2">
            {result.scenarios.map((scenario) => (
              <ScenarioCard
                key={scenario.id}
                scenario={scenario}
                isBest={scenario.id === result.bestScenario.id}
                expanded={Boolean(expandedScenarios[scenario.id])}
                onToggle={() => toggleExpand(scenario.id)}
              />
            ))}
          </div>

          {/* Contato do Escritório — Azul claro (#EEF3FB) com texto azul-900 */}
          <div className="rounded-2xl border border-azul-150 bg-azul-50 p-6 sm:p-7 print-break-inside-avoid">
            <h4 className="titulo-3 text-azul-900">
              Quer validar o melhor enquadramento para o seu caso?
            </h4>
            <p className="texto-pequeno mt-1.5 max-w-[65ch] text-azul-900/85">
              Fale com a equipe da{' '}
              <strong className="font-semibold text-azul-900">{officeConfig.name}</strong>{' '}
              para uma análise personalizada considerando sua atividade, CNAE e despesas reais.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-3 rounded-xl border border-azul-150 bg-cinza-0 p-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
                <div>
                  <p className="legenda text-cinza-600">Telefone e WhatsApp</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={`tel:+${officeConfig.whatsappNumber}`}
                      className="num-tabular text-base font-bold text-azul-900 underline-offset-2 hover:text-azul-700 hover:underline"
                    >
                      {officeConfig.phoneDisplay}
                    </a>
                    <a
                      href={`https://wa.me/${officeConfig.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-azul-600 underline-offset-2 hover:text-azul-800 hover:underline no-print"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Abrir no WhatsApp
                    </a>
                  </div>
                </div>
              </div>
              {officeConfig.instagramUrl && (
                <div className="flex items-start gap-3 rounded-xl border border-azul-150 bg-cinza-0 p-4">
                  <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
                  <div>
                    <p className="legenda text-cinza-600">Instagram</p>
                    <a
                      href={officeConfig.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="texto-pequeno mt-0.5 inline-block font-semibold text-azul-900 underline-offset-2 hover:text-azul-700 hover:underline"
                    >
                      {officeConfig.instagramHandle}
                    </a>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3 rounded-xl border border-azul-150 bg-cinza-0 p-4 sm:col-span-2 lg:col-span-1">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
                <div>
                  <p className="legenda text-cinza-600">Endereço</p>
                  <p className="texto-pequeno mt-0.5 font-medium text-azul-900">
                    {officeConfig.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Aviso legal — Cor de aviso amarelo (#FFF5DF / #7A5000) */}
          <div className="legenda flex items-start gap-2.5 rounded-xl border border-amarelo-500/30 bg-amarelo-50 p-4 text-amarelo-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amarelo-700" />
            <p>
              <strong className="font-semibold">Aviso importante:</strong> Esta simulação tem caráter estritamente
              educacional e estimativo, baseada nas regras da Reforma Tributária (LC 214/2025),
              Simples Nacional (LC 123/2006) e tabela do IRPF 2026 (Lei nº 15.270/2025).
              Fatores como ISS fixo municipal, créditos de IBS/CBS sobre insumos, número de
              dependentes, previdência privada e folha salarial podem alterar o resultado final.
              Consulte um contador antes de tomar sua decisão.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScenarioCard({
  scenario,
  isBest,
  expanded,
  onToggle,
}: {
  scenario: ScenarioResult;
  isBest: boolean;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border bg-cinza-0 p-5 sm:p-6 print-break-inside-avoid ${
        isBest ? 'border-azul-600 ring-1 ring-azul-600/20' : 'border-cinza-150'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-base font-bold text-cinza-900">
                {scenario.title}
              </h4>
              {isBest && (
                <span className="rounded-full bg-verde-50 px-2.5 py-0.5 text-xs font-semibold text-verde-700">
                  Recomendado
                </span>
              )}
              {scenario.badge && !isBest && (
                <span className="rounded-full bg-azul-50 px-2.5 py-0.5 text-xs font-semibold text-azul-800">
                  {scenario.badge}
                </span>
              )}
            </div>
            <p className="legenda mt-0.5 text-cinza-600">{scenario.subtitle}</p>
          </div>

          <div className="text-right">
            <p className="num-tabular text-lg font-bold text-azul-800">
              {formatCurrency(scenario.monthlyTotal)}
              <span className="font-sans text-xs font-normal text-cinza-600">/mês</span>
            </p>
            <p className="legenda text-cinza-600">
              Carga:{' '}
              <strong className="font-semibold text-cinza-900">
                {formatPercent(scenario.effectiveRate)}
              </strong>{' '}
              · Líquido:{' '}
              <strong className="num-tabular font-semibold text-cinza-900">
                {formatCurrency(scenario.monthlyNet)}
              </strong>
            </p>
          </div>
        </div>

        {!scenario.eligible && scenario.ineligibleReason && (
          <p className="legenda mt-3 rounded-lg bg-vermelho-50 px-3 py-2 font-medium text-vermelho-700">
            {scenario.ineligibleReason}
          </p>
        )}

        <ul className="texto-pequeno mt-4 space-y-2 text-cinza-600">
          {scenario.highlights.map((h) => (
            <li key={h} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-azul-500" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-cinza-100 pt-3.5">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggle}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-azul-600 transition-colors hover:text-azul-800 no-print"
        >
          {expanded ? (
            <>
              Ocultar memória de cálculo
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver memória de cálculo detalhada
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {expanded && (
          <div className="mt-3 space-y-2 rounded-xl bg-cinza-50 p-4">
            {scenario.items.map((item) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-3 border-b border-cinza-150 pb-2 text-xs last:border-b-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-cinza-900">{item.label}</p>
                  {item.note && <p className="text-cinza-600">{item.note}</p>}
                </div>
                <span className="shrink-0 num-tabular font-bold text-cinza-900">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 text-xs font-bold text-azul-800">
              <span>Total mensal estimado</span>
              <span className="num-tabular">{formatCurrency(scenario.monthlyTotal)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
