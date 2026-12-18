import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { officeConfig } from '../config/officeConfig';

const NAV_LINKS = [
  { href: '#guia', label: 'O que é' },
  { href: '#triagem', label: 'Quem precisa' },
  { href: '#simulador', label: 'Simulador' },
  { href: '#impostos', label: 'Impostos' },
  { href: '#contato', label: 'Contato' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cinza-150 bg-cinza-0/95 backdrop-blur no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
        <a href="#" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-azul-800 font-display text-sm font-bold tracking-tight text-cinza-0">
            CGM
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-sm font-bold tracking-tight text-azul-800 sm:text-base">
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
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-azul-800"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="#contato"
            className="hidden items-center gap-1.5 rotulo text-azul-800 transition-colors hover:text-azul-600 lg:inline-flex"
          >
            <Phone className="h-4 w-4 text-azul-600" />
            <span className="num-tabular font-semibold">{officeConfig.phoneDisplay}</span>
          </a>
          <a
            href="#simulador"
            className="inline-flex shrink-0 whitespace-nowrap items-center rounded-lg bg-azul-600 px-3.5 py-2 text-xs font-semibold text-cinza-0 transition-colors hover:bg-azul-700 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            Simular agora
          </a>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cinza-200 text-cinza-700 transition-colors hover:bg-cinza-50 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navegação móvel"
          className="border-t border-cinza-150 bg-cinza-0 px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-cinza-700 transition-colors hover:bg-azul-0 hover:text-azul-800"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
