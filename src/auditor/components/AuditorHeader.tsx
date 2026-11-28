import React from 'react';
import {
  ArrowLeft,
  FileSpreadsheet,
  Layers,
  Briefcase,
  Calculator,
  FileText,
  ShieldCheck,
  Search,
  UploadCloud,
  Scale,
} from 'lucide-react';
import { CERTIVA_LOGO_URL } from '../../data/certivaData';

export type ActiveTab =
  | 'importar'
  | 'auditoria'
  | 'servicos'
  | 'simples'
  | 'relatorio'
  | 'validador'
  | 'tabela_ncm'
  | 'lc224';

interface AuditorHeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  documentCount: number;
  itemCount: number;
  onOpenUpload: () => void;
  onBackToSite: () => void;
}

export const AuditorHeader: React.FC<AuditorHeaderProps> = ({
  activeTab,
  setActiveTab,
  documentCount,
  onOpenUpload,
  onBackToSite,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'importar', label: 'Importar XML', icon: <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'servicos', label: 'Serviços (NFS-e)', icon: <Briefcase className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'auditoria', label: 'Produtos (NF-e)', icon: <Layers className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'simples', label: 'Simples Nacional', icon: <Calculator className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'lc224', label: 'LC 224/2025', icon: <Scale className="w-3.5 h-3.5 shrink-0 text-amber-500" /> },
    { id: 'relatorio', label: 'Relatório', icon: <FileText className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'validador', label: 'Receita', icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'tabela_ncm', label: 'NCM', icon: <Search className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 print:hidden">
      {/* Faixa superior: Retorno ao site + Marca + Ação primária */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Voltar ao site + Identidade Certiva */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#09273E] bg-[#F7F9FB] hover:bg-slate-200/70 border border-slate-200 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B]"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Voltar ao site</span>
            </button>

            <div className="hidden sm:block h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setActiveTab('servicos')}
              className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38B55B] rounded-sm"
            >
              <img
                src={CERTIVA_LOGO_URL}
                alt="Certiva Contabilidade"
                referrerPolicy="no-referrer"
                className="hidden md:block h-7 w-auto object-contain shrink-0"
              />
              <span className="font-display text-sm font-bold tracking-tight text-[#09273E] whitespace-nowrap">
                Auditor Certiva XML
              </span>
            </button>
          </div>

          {/* Zone 2: Ação primária + contador discreto */}
          <div className="flex items-center gap-3 shrink-0">
            {documentCount > 0 && (
              <span className="hidden sm:inline-block text-xs font-mono text-[#5A6065] tabular-nums whitespace-nowrap">
                {documentCount} {documentCount === 1 ? 'XML' : 'XMLs'}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenUpload}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#38B55B] hover:bg-[#2C9649] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09273E] focus-visible:ring-offset-2"
            >
              <UploadCloud className="w-4 h-4 shrink-0" />
              <span>Importar Lote</span>
            </button>
          </div>
        </div>

        {/* Faixa de navegação das 8 abas do Auditor (single-line, scrollável em telas menores) */}
        <nav
          aria-label="Módulos do Auditor Certiva XML"
          className="flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-100"
        >
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#09273E] text-white'
                    : 'text-[#5A6065] hover:text-[#09273E] hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
