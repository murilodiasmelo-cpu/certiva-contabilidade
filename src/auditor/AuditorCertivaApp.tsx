import React, { useState } from 'react';
import { AuditorHeader, ActiveTab } from './components/AuditorHeader';
import { ImportModule } from './components/ImportModule';
import { ProductsAuditModule } from './components/ProductsAuditModule';
import { ServicesAuditModule } from './components/ServicesAuditModule';
import { SimplesNacionalSimulator } from './components/SimplesNacionalSimulator';
import { AccountantReportModule } from './components/AccountantReportModule';
import { ReceitaFederalValidatorModule } from './components/ReceitaFederalValidatorModule';
import { NcmConsultorModule } from './components/NcmConsultorModule';
import { LC224Module } from './components/LC224Module';
import { NFeDocument } from './types/fiscal';

interface AuditorCertivaAppProps {
  documentos: NFeDocument[];
  setDocumentos: React.Dispatch<React.SetStateAction<NFeDocument[]>>;
  onBackToSite: () => void;
}

export default function AuditorCertivaApp({
  documentos,
  setDocumentos,
  onBackToSite,
}: AuditorCertivaAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('importar');
  const [selectedKeyToValidate, setSelectedKeyToValidate] = useState<string>('');

  const handleValidateKey = (chave: string) => {
    setSelectedKeyToValidate(chave);
    setActiveTab('validador');
  };

  const totalItemsCount = documentos.reduce((acc, d) => acc + d.items.length, 0);

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-[#09273E] flex flex-col font-sans">
      <AuditorHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        documentCount={documentos.length}
        itemCount={totalItemsCount}
        onOpenUpload={() => setActiveTab('importar')}
        onBackToSite={onBackToSite}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'importar' && (
          <ImportModule
            documentos={documentos}
            setDocumentos={setDocumentos}
            onGoToAudit={() => setActiveTab('auditoria')}
            onGoToServicos={() => setActiveTab('servicos')}
            onGoToSimples={() => setActiveTab('simples')}
            onValidateKey={handleValidateKey}
          />
        )}

        {activeTab === 'servicos' && (
          <ServicesAuditModule
            documentos={documentos}
            onGoToSimples={() => setActiveTab('simples')}
            onGoToImport={() => setActiveTab('importar')}
          />
        )}

        {activeTab === 'auditoria' && (
          <ProductsAuditModule
            documentos={documentos}
            onGoToSimples={() => setActiveTab('simples')}
          />
        )}

        {activeTab === 'simples' && (
          <SimplesNacionalSimulator
            documentos={documentos}
            onGoToReport={() => setActiveTab('relatorio')}
          />
        )}

        {activeTab === 'relatorio' && (
          <AccountantReportModule documentos={documentos} />
        )}

        {activeTab === 'validador' && (
          <ReceitaFederalValidatorModule
            documentos={documentos}
            prefilledKey={selectedKeyToValidate}
          />
        )}

        {activeTab === 'lc224' && <LC224Module />}

        {activeTab === 'tabela_ncm' && <NcmConsultorModule />}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto py-5 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#5A6065] gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#09273E]">Auditor Certiva XML</span>
            <span aria-hidden="true">·</span>
            <span>A Certiva Contabilidade é uma empresa do Grupo Certiva Participações.</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span>LC nº 123/2006</span>
            <span aria-hidden="true">·</span>
            <span>Leis 10.147/00, 10.485/02 e 13.097/15</span>
            <span aria-hidden="true">·</span>
            <span>EFD-Contribuições / SEFAZ</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
