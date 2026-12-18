import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import {
  TAX_CONFIG,
  type ActivityProfileId,
  type MeiLimitPreset,
} from '../config/taxConfig';
import { formatCurrency } from '../utils/format';

type TriageCategory =
  | 'saude'
  | 'regulamentada_geral'
  | 'servicos_gerais'
  | 'comercio'
  | 'locacao'
  | 'app_driver';

interface EligibilityTriageProps {
  meiPreset: MeiLimitPreset;
  onApplyToSimulator: (activityId: ActivityProfileId, monthlyRevenue: number) => void;
}

const CATEGORIES: { id: TriageCategory; label: string; hint: string }[] = [
  {
    id: 'saude',
    label: 'Profissional da saúde',
    hint: 'Médico, dentista, psicólogo, fisioterapeuta, nutricionista',
  },
  {
    id: 'regulamentada_geral',
    label: 'Profissão regulamentada',
    hint: 'Advogado, engenheiro, arquiteto, contador, consultor',
  },
  {
    id: 'servicos_gerais',
    label: 'Serviços gerais, TI ou cursos',
    hint: 'Autônomo, tecnologia, marketing, design, estética, aulas',
  },
  {
    id: 'comercio',
    label: 'Comércio e vendas',
    hint: 'Revenda de produtos, artesanato, vendas online',
  },
  {
    id: 'locacao',
    label: 'Locação de imóveis próprios',
    hint: 'Aluguel residencial ou comercial no CPF',
  },
  {
    id: 'app_driver',
    label: 'Motorista ou entregador de aplicativo',
    hint: 'Uber, 99, iFood e plataformas digitais',
  },
];

export function EligibilityTriage({
  meiPreset,
  onApplyToSimulator,
}: EligibilityTriageProps) {
  const [category, setCategory] = useState<TriageCategory>('saude');
  const [hasCnpjAlready, setHasCnpjAlready] = useState<boolean>(false);
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(8000);
  const [rentalPropertiesCount, setRentalPropertiesCount] = useState<number>(2);

  const preset = TAX_CONFIG.meiPresets[meiPreset];
  const annualRevenue = monthlyRevenue * 12;

  const getVerdict = () => {
    if (hasCnpjAlready) {
      return {
        status: 'exempt' as const,
        badge: 'Você já atua como PJ',
        title: 'Não precisa de CNPJ Técnico para o que fatura na empresa',
        description:
          'O CNPJ Técnico (PFAE) vale apenas para receitas recebidas no CPF. Quem já fatura por um CNPJ empresarial (MEI, SLU ou LTDA) segue as regras do próprio regime.',
        simulatorActivity: null as ActivityProfileId | null,
      };
    }

    if (category === 'locacao') {
      const isTaxpayer =
        (rentalPropertiesCount > 3 && annualRevenue > 240_000) ||
        annualRevenue > 288_000;

      if (isTaxpayer) {
        return {
          status: 'required' as const,
          badge: 'Regra especial de locação',
          title: 'Você se enquadra como contribuinte de IBS e CBS em 2027',
          description:
            'Pela LC 214/2025, locação de imóveis próprios no CPF exige CNPJ Técnico quando supera 3 imóveis distintos e R$ 240 mil/ano (ou receita acima de R$ 288 mil/ano). A alíquota tem redutor de 70% (3,15% em 2027).',
          simulatorActivity: null,
        };
      }

      return {
        status: 'exempt' as const,
        badge: 'Dispensado pela regra de locação',
        title: 'Você está dispensado do CNPJ Técnico nessa condição',
        description:
          'Aluguéis abaixo dos limites de habitualidade da LC 214/2025 (até 3 imóveis ou receita anual abaixo de R$ 240 mil) não sofrem IBS/CBS e seguem apenas no Carnê-Leão e IRPF.',
        simulatorActivity: null,
      };
    }

    if (category === 'app_driver') {
      const effectiveAnnualForLimit = annualRevenue * 0.25;
      const isNano = effectiveAnnualForLimit < preset.nanoAnnualLimit;

      if (isNano) {
        return {
          status: 'exempt' as const,
          badge: 'Dispensado (regra de 25%)',
          title: 'Você se enquadra como Nanoempreendedor',
          description: `Motoristas e entregadores de aplicativo computam apenas 25% do valor bruto para o limite do Nanoempreendedor. Seu valor considerado é ${formatCurrency(effectiveAnnualForLimit)}/ano — abaixo do teto de ${formatCurrency(preset.nanoAnnualLimit)}/ano.`,
          simulatorActivity: 'servicos_gerais' as ActivityProfileId,
        };
      }

      return {
        status: 'required' as const,
        badge: 'Acima do teto mesmo com regra de 25%',
        title: 'Você supera o limite do Nanoempreendedor',
        description: `Mesmo considerando 25% do faturamento bruto (${formatCurrency(effectiveAnnualForLimit)}/ano), o valor passa de ${formatCurrency(preset.nanoAnnualLimit)}/ano. Simule abaixo se compensa abrir MEI ou Simples Nacional.`,
        simulatorActivity: 'servicos_gerais' as ActivityProfileId,
      };
    }

    if (category === 'saude' || category === 'regulamentada_geral') {
      return {
        status: 'required' as const,
        badge: 'Obrigatório em 2027 se atuar no CPF',
        title: 'Profissão regulamentada precisa de CNPJ Técnico ou empresa',
        description:
          'Profissões fiscalizadas por conselho de classe (médicos, advogados, engenheiros, psicólogos, contadores etc.) são vedadas ao MEI e não podem ser Nanoempreendedor — mesmo com faturamento baixo.',
        simulatorActivity: category as ActivityProfileId,
      };
    }

    if (annualRevenue < preset.nanoAnnualLimit) {
      return {
        status: 'exempt' as const,
        badge: 'Dispensado como Nanoempreendedor',
        title: 'Você fica isento de IBS/CBS e dispensado do CNPJ Técnico',
        description: `Seu faturamento anual estimado (${formatCurrency(annualRevenue)}) está abaixo do limite de ${formatCurrency(preset.nanoAnnualLimit)}/ano. Ainda assim, vale simular abaixo se o MEI sai mais barato que pagar 20% de INSS como autônomo.`,
        simulatorActivity: category as ActivityProfileId,
      };
    }

    return {
      status: 'required' as const,
      badge: 'Acima do limite de Nanoempreendedor',
      title: 'Você precisará do CNPJ Técnico em 2027 — ou abrir um CNPJ',
      description: `Com receita anual estimada de ${formatCurrency(annualRevenue)}, você supera o teto de ${formatCurrency(preset.nanoAnnualLimit)}/ano. Compare abaixo o custo do CNPJ Técnico frente ao MEI e ao Simples Nacional.`,
      simulatorActivity: category as ActivityProfileId,
    };
  };

  const verdict = getVerdict();

  return (
    <section id="triagem" className="scroll-mt-20 border-y border-azul-100 bg-azul-0 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-[62ch]">
          <h2 className="titulo-2 text-azul-800">
            Eu preciso tirar o CNPJ Técnico?
          </h2>
          <p className="texto-grande mt-2.5 text-cinza-600">
            Informe sua situação atual para saber se a obrigatoriedade de 2027 se aplica ao seu caso.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Perguntas */}
          <div className="space-y-6 rounded-2xl border border-cinza-150 bg-cinza-0 p-6 sm:p-7 lg:col-span-7">
            <div>
              <p className="rotulo text-cinza-900">
                1. Você já tem CNPJ ativo para faturar essa atividade?
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={!hasCnpjAlready}
                  onClick={() => setHasCnpjAlready(false)}
                  className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    !hasCnpjAlready
                      ? 'border-azul-600 bg-azul-600 text-cinza-0'
                      : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                  }`}
                >
                  Não, atuo no CPF
                </button>
                <button
                  type="button"
                  aria-pressed={hasCnpjAlready}
                  onClick={() => setHasCnpjAlready(true)}
                  className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    hasCnpjAlready
                      ? 'border-azul-600 bg-azul-600 text-cinza-0'
                      : 'border-cinza-200 bg-cinza-0 text-cinza-700 hover:bg-azul-0'
                  }`}
                >
                  Sim, já tenho CNPJ
                </button>
              </div>
            </div>

            {!hasCnpjAlready && (
              <>
                <div>
                  <p className="rotulo text-cinza-900">
                    2. Qual atividade você exerce como Pessoa Física?
                  </p>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {CATEGORIES.map((item) => {
                      const active = category === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCategory(item.id)}
                          className={`rounded-xl border p-3.5 text-left transition-colors ${
                            active
                              ? 'border-azul-600 bg-azul-50 ring-1 ring-azul-600'
                              : 'border-cinza-200 bg-cinza-0 hover:border-azul-300 hover:bg-azul-0'
                          }`}
                        >
                          <div className="text-sm font-semibold text-azul-900">
                            {item.label}
                          </div>
                          <p className="legenda mt-0.5 text-cinza-600">{item.hint}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="triage-revenue"
                      className="rotulo block text-cinza-900"
                    >
                      3. Faturamento bruto mensal médio (R$)
                    </label>
                    <input
                      id="triage-revenue"
                      type="number"
                      min={0}
                      step={500}
                      value={monthlyRevenue}
                      onChange={(e) => setMonthlyRevenue(Math.max(0, Number(e.target.value)))}
                      className="mt-2 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3.5 py-2.5 num-tabular text-base font-bold text-cinza-900 focus:border-azul-600 focus:outline-none"
                    />
                    <p className="legenda mt-1.5 text-cinza-600">
                      Equivalente anual:{' '}
                      <strong className="num-tabular font-bold text-azul-800">
                        {formatCurrency(annualRevenue)}
                      </strong>
                    </p>
                  </div>

                  {category === 'locacao' && (
                    <div>
                      <label
                        htmlFor="triage-properties"
                        className="rotulo block text-cinza-900"
                      >
                        Quantidade de imóveis locados
                      </label>
                      <input
                        id="triage-properties"
                        type="number"
                        min={1}
                        max={100}
                        step={1}
                        value={rentalPropertiesCount}
                        onChange={(e) =>
                          setRentalPropertiesCount(
                            Math.max(1, Math.floor(Number(e.target.value) || 1)),
                          )
                        }
                        className="mt-2 w-full rounded-lg border border-cinza-200 bg-cinza-0 px-3.5 py-2.5 num-tabular text-base font-bold text-cinza-900 focus:border-azul-600 focus:outline-none"
                      />
                      <p className="legenda mt-1.5 text-cinza-600">
                        Critério LC 214/2025: mais de 3 imóveis e R$ 240 mil/ano, ou receita acima de R$ 288 mil/ano.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Resultado da Triagem — Azul-900 no azul claro (#EEF3FB), combinação aprovada CGM */}
          <div className="flex flex-col justify-between rounded-2xl border border-azul-200 border-t-4 border-t-azul-800 bg-azul-50 p-6 sm:p-7 text-azul-900 lg:col-span-5">
            <div>
              {verdict.status === 'exempt' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-verde-50 px-3 py-1 text-xs font-semibold text-verde-700 ring-1 ring-verde-500/20">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {verdict.badge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amarelo-50 px-3 py-1 text-xs font-semibold text-amarelo-700 ring-1 ring-amarelo-500/25">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {verdict.badge}
                </span>
              )}

              <h3 className="titulo-3 mt-4 text-azul-900">{verdict.title}</h3>

              <p className="texto-pequeno mt-3 leading-relaxed text-azul-900/85">
                {verdict.description}
              </p>
            </div>

            <div className="mt-6 space-y-3 border-t border-azul-200 pt-5">
              {verdict.simulatorActivity ? (
                <button
                  type="button"
                  onClick={() =>
                    onApplyToSimulator(verdict.simulatorActivity!, monthlyRevenue)
                  }
                  className="botao flex w-full items-center justify-center rounded-lg bg-azul-600 px-4 py-3 text-cinza-0 transition-colors hover:bg-azul-700 no-print"
                >
                  Simular este perfil
                </button>
              ) : (
                <a
                  href="#contato"
                  className="botao flex w-full items-center justify-center rounded-lg bg-azul-600 px-4 py-3 text-cinza-0 transition-colors hover:bg-azul-700 no-print"
                >
                  Falar com nosso escritório
                </a>
              )}

              <p className="legenda flex items-start gap-1.5 text-cinza-600">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azul-600" />
                Teto considerado na triagem: {preset.shortLabel}. Você pode alternar no simulador abaixo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
