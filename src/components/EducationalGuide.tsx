export function EducationalGuide() {
  return (
    <>
      {/* Hero — Azul da marca (#11326B) com composição assimétrica */}
      <section className="bg-azul-800 text-cinza-0">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="texto-pequeno font-medium text-azul-200">
                Reforma Tributária · Lei Complementar nº 214/2025
              </p>

              <h1 className="titulo-1 mt-3 text-cinza-0">
                CNPJ Técnico ou Simples Nacional? Veja o que vale mais a pena.
              </h1>

              <p className="texto-grande mt-5 max-w-[56ch] text-azul-100">
                A partir de janeiro de 2027, autônomos e profissionais liberais que
                faturam no CPF podem precisar do CNPJ Técnico (PFAE) para recolher
                IBS e CBS. Descubra se a regra vale para você e compare o imposto
                mensal no CPF frente à abertura de empresa.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 no-print">
                <a
                  href="#simulador"
                  className="botao inline-flex items-center rounded-lg bg-azul-600 px-6 py-3.5 text-cinza-0 ring-1 ring-azul-400/35 transition-colors hover:bg-azul-500"
                >
                  Simular meu faturamento
                </a>
                <a
                  href="#triagem"
                  className="botao inline-flex items-center rounded-lg border border-azul-400/50 px-6 py-3.5 text-cinza-0 transition-colors hover:bg-azul-700"
                >
                  Verificar se sou obrigado
                </a>
              </div>
            </div>

            {/* Quadro numérico de impacto real em 2027 */}
            <div className="rounded-2xl border border-azul-700 bg-azul-900/45 p-6 sm:p-7 lg:col-span-5">
              <p className="rotulo text-azul-200">
                Novos tributos sobre o consumo na PF em 2027
              </p>
              <p className="legenda mt-1 text-azul-200/80">
                Somados ao IRPF (até 27,5%), INSS autônomo (20%) e ISS.
              </p>

              <dl className="mt-5 divide-y divide-azul-700/80">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="texto-pequeno text-azul-100">
                    Serviços gerais e comércio
                  </dt>
                  <dd className="num-tabular text-lg font-bold text-cinza-0">
                    +10,50%
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="texto-pequeno text-azul-100">
                    Profissões regulamentadas (redutor 30%)
                  </dt>
                  <dd className="num-tabular text-lg font-bold text-cinza-0">
                    +7,35%
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="texto-pequeno text-azul-100">
                    Saúde e educação (redutor 60%)
                  </dt>
                  <dd className="num-tabular text-lg font-bold text-cinza-0">
                    +4,20%
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-3">
                  <dt className="texto-pequeno text-azul-100">
                    Locação de imóveis (redutor 70%)
                  </dt>
                  <dd className="num-tabular text-lg font-bold text-cinza-0">
                    +3,15%
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Guia Educativo — Fundo branco amplo (50% branco/neutros claros) */}
      <section id="guia" className="scroll-mt-20 bg-cinza-0 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="titulo-2 text-azul-800">
                O que é o CNPJ Técnico e o que muda na rotina
              </h2>
              <p className="texto-grande mt-4 max-w-[62ch] text-cinza-600">
                Chamado oficialmente pela Receita Federal de{' '}
                <strong className="font-semibold text-cinza-900">
                  CNPJ da Pessoa Física com Atividade Econômica (PFAE)
                </strong>
                , ele é apenas um número de identificação fiscal vinculado ao CPF.
                Ele não abre uma empresa nem transforma você em MEI ou empresário.
              </p>

              <div className="mt-8 grid gap-8 border-t border-cinza-150 pt-8 sm:grid-cols-2">
                <div>
                  <h3 className="titulo-3 text-cinza-900">Continua igual no CPF</h3>
                  <ul className="texto-pequeno mt-3 space-y-2.5 text-cinza-600">
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cinza-400" />
                      <span>Natureza jurídica segue como Pessoa Física.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cinza-400" />
                      <span>Imposto de Renda continua no Carnê-Leão (até 27,5%).</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cinza-400" />
                      <span>INSS permanece em 20% como contribuinte individual até o teto.</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="titulo-3 text-azul-800">Entra a partir de 2027</h3>
                  <ul className="texto-pequeno mt-3 space-y-2.5 text-cinza-600">
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-azul-600" />
                      <span>Cadastro gratuito via Gov.br vinculado ao CPF.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-azul-600" />
                      <span>Emissão obrigatória pelo Emissor Nacional de NFS-e.</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-azul-600" />
                      <span>Recolhimento mensal de CBS e IBS sobre os serviços prestados.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Destaque lateral — Azul claro (#EEF3FB) com texto azul-900 */}
            <aside className="rounded-2xl border border-azul-150 bg-azul-50 p-6 sm:p-7 lg:col-span-5 lg:self-start">
              <h3 className="titulo-3 text-azul-900">
                Por que vale comparar antes de 2027
              </h3>
              <p className="texto-pequeno mt-3 text-azul-900/85">
                Quem permanece no CPF acumula IRPF progressivo, INSS de 20% e os
                novos tributos sobre consumo (CBS e IBS). Já no Simples Nacional,
                os tributos ficam unificados no DAS e o lucro distribuído com
                contabilidade regular é isento de IRPF.
              </p>
              <div className="mt-5 border-t border-azul-200/80 pt-5">
                <p className="rotulo text-azul-900">Quem fica dispensado</p>
                <p className="texto-pequeno mt-1.5 text-azul-900/85">
                  O <strong className="font-semibold text-azul-900">Nanoempreendedor</strong>{' '}
                  (receita anual abaixo de 50% do limite do MEI) fica isento de IBS/CBS e
                  dispensado do CNPJ Técnico — exceto profissões regulamentadas, que são
                  vedadas ao MEI por lei.
                </p>
              </div>
            </aside>
          </div>

          {/* Tabela Comparativa Qualitativa */}
          <div className="mt-14 overflow-hidden rounded-2xl border border-cinza-150 bg-cinza-0">
            <div className="border-b border-cinza-150 bg-cinza-50 px-6 py-4">
              <h3 className="titulo-3 text-azul-800">
                Diferenças práticas entre CNPJ Técnico e Simples Nacional
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b border-cinza-150 bg-cinza-0 rotulo text-cinza-600">
                    <th className="px-6 py-3.5 font-semibold">Critério</th>
                    <th className="px-6 py-3.5 font-semibold">PF com CNPJ Técnico</th>
                    <th className="px-6 py-3.5 font-semibold text-azul-800">
                      Simples Nacional (ME ou SLU)
                    </th>
                  </tr>
                </thead>
                <tbody className="texto-pequeno divide-y divide-cinza-100 text-cinza-700">
                  <tr>
                    <td className="px-6 py-4 font-semibold text-cinza-900">Natureza jurídica</td>
                    <td className="px-6 py-4">Continua Pessoa Física, sem separação patrimonial</td>
                    <td className="px-6 py-4">Pessoa Jurídica formal (separa patrimônio PF e PJ)</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-semibold text-cinza-900">Tributos mensais</td>
                    <td className="px-6 py-4">IRPF (até 27,5%) + INSS (20%) + ISS + CBS/IBS</td>
                    <td className="px-6 py-4">Guia única DAS (a partir de 4% ou 6%) + INSS no pró-labore</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-semibold text-cinza-900">Lucro distribuído</td>
                    <td className="px-6 py-4 text-vermelho-700">
                      Todo rendimento tributável sofre IRPF (salvo Livro Caixa)
                    </td>
                    <td className="px-6 py-4 font-medium text-verde-700">
                      Isento de IRPF mantendo escrituração contábil regular
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-semibold text-cinza-900">Custo fixo mensal</td>
                    <td className="px-6 py-4">Cadastro gratuito, sem honorário obrigatório</td>
                    <td className="px-6 py-4">Abertura da empresa e honorário contábil mensal</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-semibold text-cinza-900">Quando costuma vencer</td>
                    <td className="px-6 py-4">Faturamento baixo ou despesas altas no Livro Caixa</td>
                    <td className="px-6 py-4 font-medium text-azul-800">
                      Na maioria dos casos acima de R$ 5 mil a R$ 7 mil por mês
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
