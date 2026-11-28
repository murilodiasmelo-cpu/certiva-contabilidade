import { useState } from 'react';
import { FileCode2, Menu, X } from 'lucide-react';
import { CERTIVA_LOGO_URL } from '../data/certivaData';

interface HeaderProps {
  onRequestQuote: () => void;
  onOpenAuditor: () => void;
}

const NAV_LINKS = [
  { label: 'A Empresa', href: '#empresa' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Abertura', href: '#abertura' },
  { label: 'Links Úteis', href: '#links-uteis' },
  { label: 'Contato', href: '#contato' },
];

export default function Header({ onRequestQuote, onOpenAuditor }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  const handleCtaClick = () => {
    setMobileMenuOpen(false);
    onRequestQuote();
  };

  const handleAuditorClick = () => {
    setMobileMenuOpen(false);
    onOpenAuditor();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand mark */}
        <a
          href="#inicio"
          aria-label="Certiva Contabilidade - Página inicial"
          className="shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B] rounded-sm"
        >
          {!logoError ? (
            <img
              src={CERTIVA_LOGO_URL}
              alt="Certiva Contabilidade"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 sm:h-10 w-auto object-contain"
            />
          ) : (
            <span className="font-display text-xl font-bold tracking-tight text-[#09273E] whitespace-nowrap">
              CERTIVA CONTABILIDADE
            </span>
          )}
        </a>

        {/* Zone 2: Navigation links + eye-catching Auditor Certiva XML button right next to Contato */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#5A6065]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#09273E] hover:border-[#38B55B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B] rounded-sm"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={handleAuditorClick}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs xl:text-sm font-bold text-white bg-[#38B55B] hover:bg-[#2C9649] rounded-sm shadow-sm shadow-[#38B55B]/30 ring-1 ring-[#38B55B]/40 transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09273E] focus-visible:ring-offset-2"
          >
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>Auditor Certiva XML</span>
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile quick access + drawer trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAuditorClick}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#38B55B] hover:bg-[#2C9649] rounded-sm shadow-sm shadow-[#38B55B]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09273E]"
          >
            <FileCode2 className="w-3.5 h-3.5 shrink-0" />
            <span>Auditor XML</span>
          </button>

          <button
            type="button"
            onClick={handleCtaClick}
            className="hidden sm:inline-flex items-center justify-center px-4 xl:px-5 py-2.5 text-sm font-semibold text-white bg-[#09273E] hover:bg-[#103A5C] rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B] focus-visible:ring-offset-2"
          >
            Solicitar Proposta
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#09273E] border border-slate-200 rounded-sm hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 sm:px-6 py-4">
          <nav aria-label="Navegação móvel" className="flex flex-col divide-y divide-slate-100">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="py-3 text-sm font-medium text-[#09273E] hover:text-[#38B55B] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                onClick={handleAuditorClick}
                className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#38B55B] hover:bg-[#2C9649] rounded-sm shadow-sm transition-colors cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 shrink-0" />
                <span>Auditor Certiva XML</span>
              </button>
              <button
                type="button"
                onClick={handleCtaClick}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#09273E] hover:bg-[#103A5C] rounded-sm transition-colors cursor-pointer"
              >
                Solicitar Proposta
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
