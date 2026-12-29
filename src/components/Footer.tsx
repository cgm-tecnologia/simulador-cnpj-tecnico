import { Clock, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { officeConfig } from '../config/officeConfig';

export function Footer() {
  return (
    <footer id="contato" className="scroll-mt-20 border-t border-cinza-150 bg-cinza-50 text-cinza-700">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-azul-800 font-display text-sm font-bold tracking-tight text-cinza-0">
                CGM
              </div>
              <div>
                <p className="font-display text-base font-bold text-azul-800">
                  {officeConfig.name}
                </p>
                {officeConfig.crc && (
                  <p className="legenda text-cinza-600">{officeConfig.crc}</p>
                )}
              </div>
            </div>
            <p className="texto-pequeno mt-3 max-w-md text-cinza-600">
              {officeConfig.tagline}
            </p>
          </div>

          <div className="space-y-2.5 texto-pequeno">
            <p className="rotulo font-semibold text-cinza-900">
              Atendimento e localização
            </p>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <a
                  href={`tel:+${officeConfig.whatsappNumber}`}
                  className="num-tabular font-bold text-azul-900 underline-offset-2 hover:text-azul-700 hover:underline"
                >
                  {officeConfig.phoneDisplay}
                </a>
                <a
                  href={`https://wa.me/${officeConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="legenda inline-flex items-center gap-1 font-semibold text-azul-600 underline-offset-2 hover:text-azul-800 hover:underline no-print"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
            {officeConfig.instagramUrl && (
              <div className="flex items-start gap-2.5">
                <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
                <a
                  href={officeConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-azul-900 underline-offset-2 hover:text-azul-700 hover:underline"
                >
                  {officeConfig.instagramHandle}
                </a>
              </div>
            )}
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
              <span className="text-cinza-700">{officeConfig.address}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-azul-600" />
              <span className="text-cinza-700">{officeConfig.businessHours}</span>
            </div>
          </div>
        </div>

        <div className="legenda mt-10 flex flex-col gap-2 border-t border-cinza-200 pt-6 text-cinza-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Simulador educacional baseado na LC 214/2025, LC 123/2006 e Lei nº 15.270/2025.
          </p>
          <p>
            © {new Date().getFullYear()} {officeConfig.name}
            {officeConfig.crc ? ` · ${officeConfig.crc}` : ''}
          </p>
        </div>
      </div>
    </footer>
  );
}
