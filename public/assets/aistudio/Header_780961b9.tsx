/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FileSpreadsheet, 
  Layers, 
  Briefcase,
  Calculator, 
  FileText, 
  ShieldCheck, 
  Search,
  UploadCloud,
  Scale
} from 'lucide-react';

export type ActiveTab = 'importar' | 'auditoria' | 'servicos' | 'simples' | 'relatorio' | 'validador' | 'tabela_ncm' | 'lc224';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  documentCount: number;
  itemCount: number;
  onOpenUpload: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  documentCount,
  onOpenUpload,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'importar', label: 'Importar XML', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'servicos', label: 'Serviços (NFS-e)', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'auditoria', label: 'Produtos (NF-e)', icon: <Layers className="w-4 h-4" /> },
    { id: 'simples', label: 'Simples Nacional', icon: <Calculator className="w-4 h-4" /> },
    { id: 'lc224', label: 'LC 224/2025', icon: <Scale className="w-4 h-4 text-amber-500" /> },
    { id: 'relatorio', label: 'Relatório', icon: <FileText className="w-4 h-4" /> },
    { id: 'validador', label: 'Receita', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'tabela_ncm', label: 'NCM', icon: <Search className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs tracking-wider shrink-0">
              GC
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('importar')}
              className="text-sm font-bold tracking-tight text-slate-900 hover:text-slate-700 transition-colors whitespace-nowrap text-left"
            >
              GRUPO CERTIVA
            </button>
          </div>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden xl:flex items-center gap-1 min-w-0">
            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {documentCount > 0 && (
              <span className="hidden sm:inline-block text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                {documentCount} {documentCount === 1 ? 'XML' : 'XMLs'}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenUpload}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Importar Lote</span>
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Navigation bar */}
        <div className="xl:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-100">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md shrink-0 transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
