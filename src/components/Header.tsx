import { Phone } from 'lucide-react';
import { officeConfig } from '../config/officeConfig';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-cinza-150 bg-cinza-0/95 backdrop-blur no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <a href="#" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-azul-800 font-display text-sm font-bold tracking-tight text-cinza-0">
            CGM
          </div>
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight text-azul-800">
              {officeConfig.name}
            </span>
            <span className="hidden text-xs text-cinza-600 sm:block">
              Simulador de CNPJ Técnico e Simples Nacional
            </span>
          </div>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 rotulo text-cinza-600 md:flex"
        >
          <a href="#guia" className="transition-colors hover:text-azul-800">
            O que é
          </a>
          <a href="#triagem" className="transition-colors hover:text-azul-800">
            Quem precisa
          </a>
          <a href="#simulador" className="transition-colors hover:text-azul-800">
            Simulador
          </a>
          <a href="#impostos" className="transition-colors hover:text-azul-800">
            Impostos
          </a>
          <a href="#contato" className="transition-colors hover:text-azul-800">
            Contato
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#contato"
            className="hidden items-center gap-1.5 rotulo text-azul-800 transition-colors hover:text-azul-600 lg:inline-flex"
          >
            <Phone className="h-4 w-4 text-azul-600" />
            <span className="num-tabular font-semibold">{officeConfig.phoneDisplay}</span>
          </a>
          <a
            href="#simulador"
            className="inline-flex items-center rounded-lg bg-azul-600 px-4 py-2.5 text-sm font-semibold text-cinza-0 transition-colors hover:bg-azul-700"
          >
            Simular agora
          </a>
        </div>
      </div>
    </header>
  );
}
