import { formatCurrency, formatPercent } from '../utils/format';
import type { SimulationResult } from '../engine/taxEngine';

interface ComparisonTableProps {
  result: SimulationResult;
}

export function ComparisonTable({ result }: ComparisonTableProps) {
  const { pfScenario, simplesScenario, input, effectiveCbsRate, effectiveIbsRate } = result;
  const pf = pfScenario.breakdown;
  const pj = simplesScenario.breakdown;

  const pfIbsCbsTotal = pf.cbs + pf.ibs;
  const pfBillingWithIbsCbs = input.monthlyRevenue + pfIbsCbsTotal;

  const showAccountingRow = input.includeAccountingFee && pj.accountingFee > 0;
  const showIssRow = pf.iss > 0;

  const pfTotal = pfScenario.monthlyTotal;
  const pjTotal = simplesScenario.monthlyTotal;
  const pjWins = pjTotal <= pfTotal;

  const pfRateOnBilling =
    input.monthlyRevenue > 0 ? pfTotal / input.monthlyRevenue : 0;
  const pjRateOnBilling =
    input.monthlyRevenue > 0 ? pjTotal / input.monthlyRevenue : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-cinza-150 bg-cinza-0 print-break-inside-avoid">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-cinza-150">
              <th className="bg-cinza-0 px-5 py-4 rotulo font-semibold text-cinza-600">
                Impostos por mês
              </th>
              <th className="bg-cinza-0 px-5 py-4 text-right rotulo font-semibold text-cinza-600">
                CPF + CNPJ Técnico
              </th>
              <th className="bg-azul-800 px-5 py-4 text-right rotulo font-semibold text-cinza-0">
                <span>Empresa (Simples)</span>
                {!simplesScenario.eligible && (
                  <span className="mt-0.5 block text-[11px] font-normal text-azul-200">
                    Acima do teto R$ 4,8M (ref.)
                  </span>
                )}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-cinza-100 texto-pequeno">
            {/* Faturamento */}
            <tr>
              <td className="bg-cinza-0 px-5 py-4 font-semibold text-cinza-900">
                Faturamento
              </td>
              <td className="bg-cinza-0 px-5 py-4 text-right">
                <p className="num-tabular text-base font-bold text-cinza-900">
                  {formatCurrency(pfBillingWithIbsCbs)}
                </p>
                <p className="legenda text-cinza-600">
                  {formatCurrency(input.monthlyRevenue)} + CBS e IBS
                </p>
              </td>
              <td className="bg-azul-0 px-5 py-4 text-right">
                <p className="num-tabular text-base font-bold text-azul-900">
                  {formatCurrency(input.monthlyRevenue)}
                </p>
                <p className="legenda text-cinza-600">
                  CBS e IBS dentro do Simples
                </p>
              </td>
            </tr>

            {/* INSS */}
            <tr>
              <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">INSS</td>
              <td className="bg-cinza-0 px-5 py-3.5 text-right num-tabular font-semibold text-cinza-800">
                {formatCurrency(pf.inss)}
              </td>
              <td className="bg-azul-0 px-5 py-3.5 text-right num-tabular font-bold text-azul-900">
                {formatCurrency(pj.inss)}
              </td>
            </tr>

            {/* Imposto de Renda */}
            <tr>
              <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                Imposto de Renda
              </td>
              <td className="bg-cinza-0 px-5 py-3.5 text-right num-tabular font-semibold text-cinza-800">
                {formatCurrency(pf.irpf)}
              </td>
              <td className="bg-azul-0 px-5 py-3.5 text-right num-tabular font-bold text-azul-900">
                {formatCurrency(pj.irpf)}
              </td>
            </tr>

            {/* Simples Nacional */}
            <tr>
              <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                Simples Nacional
              </td>
              <td className="bg-cinza-0 px-5 py-3.5 text-right text-cinza-400">
                —
              </td>
              <td className="bg-azul-0 px-5 py-3.5 text-right num-tabular font-bold text-azul-900">
                {formatCurrency(pj.das)}
              </td>
            </tr>

            {/* ISS */}
            {showIssRow && (
              <tr>
                <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                  ISS ({formatPercent(input.issRate, 1)})
                </td>
                <td className="bg-cinza-0 px-5 py-3.5 text-right num-tabular font-semibold text-cinza-800">
                  {formatCurrency(pf.iss)}
                </td>
                <td className="bg-azul-0 px-5 py-3.5 text-right legenda text-cinza-600">
                  já no Simples Nacional
                </td>
              </tr>
            )}

            {/* CBS */}
            <tr>
              <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                CBS ({formatPercent(effectiveCbsRate, 2)})
              </td>
              <td className="bg-cinza-0 px-5 py-3.5 text-right num-tabular font-semibold text-cinza-800">
                {formatCurrency(pf.cbs)}
              </td>
              <td className="bg-azul-0 px-5 py-3.5 text-right legenda text-cinza-600">
                já no Simples Nacional
              </td>
            </tr>

            {/* IBS */}
            <tr>
              <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                IBS ({formatPercent(effectiveIbsRate, 2)})
              </td>
              <td className="bg-cinza-0 px-5 py-3.5 text-right num-tabular font-semibold text-cinza-800">
                {formatCurrency(pf.ibs)}
              </td>
              <td className="bg-azul-0 px-5 py-3.5 text-right legenda text-cinza-600">
                já no Simples Nacional
              </td>
            </tr>

            {/* Honorário contábil */}
            {showAccountingRow && (
              <tr>
                <td className="bg-cinza-0 px-5 py-3.5 text-cinza-700">
                  Honorário contábil
                </td>
                <td className="bg-cinza-0 px-5 py-3.5 text-right text-cinza-400">
                  —
                </td>
                <td className="bg-azul-0 px-5 py-3.5 text-right num-tabular font-bold text-azul-900">
                  {formatCurrency(pj.accountingFee)}
                </td>
              </tr>
            )}

            {/* Total */}
            <tr className="border-t-2 border-cinza-900">
              <td className="bg-cinza-0 px-5 py-4 font-display text-base font-bold text-cinza-900">
                {showAccountingRow ? 'Total mensal' : 'Total de impostos'}
              </td>
              <td
                className={`bg-cinza-0 px-5 py-4 text-right num-tabular text-lg font-bold ${
                  pjWins ? 'text-vermelho-500' : 'text-verde-500'
                }`}
              >
                {formatCurrency(pfTotal)}
              </td>
              <td
                className={`bg-azul-50 px-5 py-4 text-right num-tabular text-lg font-bold ${
                  pjWins ? 'text-verde-500' : 'text-vermelho-500'
                }`}
              >
                {formatCurrency(pjTotal)}
              </td>
            </tr>

            {/* % do faturamento */}
            <tr className="border-t border-cinza-150">
              <td className="bg-cinza-0 px-5 py-3.5 font-semibold text-cinza-900">
                % do faturamento bruto
              </td>
              <td
                className={`bg-cinza-0 px-5 py-3.5 text-right num-tabular text-base font-bold ${
                  pjWins ? 'text-vermelho-500' : 'text-verde-500'
                }`}
              >
                {formatPercent(pfRateOnBilling, 1)}
              </td>
              <td
                className={`bg-azul-50 px-5 py-3.5 text-right num-tabular text-base font-bold ${
                  pjWins ? 'text-verde-500' : 'text-vermelho-500'
                }`}
              >
                {formatPercent(pjRateOnBilling, 1)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
