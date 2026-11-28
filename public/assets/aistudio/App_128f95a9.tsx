/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header, ActiveTab } from './components/Header';
import { ImportModule } from './components/ImportModule';
import { ProductsAuditModule } from './components/ProductsAuditModule';
import { ServicesAuditModule } from './components/ServicesAuditModule';
import { SimplesNacionalSimulator } from './components/SimplesNacionalSimulator';
import { AccountantReportModule } from './components/AccountantReportModule';
import { ReceitaFederalValidatorModule } from './components/ReceitaFederalValidatorModule';
import { NcmConsultorModule } from './components/NcmConsultorModule';
import { LC224Module } from './components/LC224Module';
import { NFeDocument } from './types/fiscal';
import { carregarNFSeAnexadasNoProjeto } from './utils/xmlParser';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('servicos');
  const [documentos, setDocumentos] = useState<NFeDocument[]>([]);
  const [selectedKeyToValidate, setSelectedKeyToValidate] = useState<string>('');
  const [isLoadingProjectNFSe, setIsLoadingProjectNFSe] = useState<boolean>(false);

  const handleLoadProjectNFSe = useCallback(async () => {
    setIsLoadingProjectNFSe(true);
    try {
      const loaded = await carregarNFSeAnexadasNoProjeto();
      if (loaded.length > 0) {
        setDocumentos(prev => {
          const existingIds = new Set(prev.map(d => d.chNFe || d.id));
          const novos = loaded.filter(d => !existingIds.has(d.chNFe || d.id));
          return [...prev, ...novos];
        });
      }
    } finally {
      setIsLoadingProjectNFSe(false);
    }
  }, []);

  // Carrega automaticamente os 4 XMLs de NFS-e anexados no projeto na inicialização
  useEffect(() => {
    handleLoadProjectNFSe();
  }, [handleLoadProjectNFSe]);

  const handleValidateKey = (chave: string) => {
    setSelectedKeyToValidate(chave);
    setActiveTab('validador');
  };

  const totalItemsCount = documentos.reduce((acc, d) => acc + d.items.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Bar seguindo o Contrato de 3 Zonas */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        documentCount={documentos.length}
        itemCount={totalItemsCount}
        onOpenUpload={() => setActiveTab('importar')}
      />

      {/* Conteúdo Principal do Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'importar' && (
          <ImportModule
            documentos={documentos}
            setDocumentos={setDocumentos}
            onGoToAudit={() => setActiveTab('auditoria')}
            onGoToServicos={() => setActiveTab('servicos')}
            onGoToSimples={() => setActiveTab('simples')}
            onValidateKey={handleValidateKey}
            onLoadProjectNFSe={handleLoadProjectNFSe}
            isLoadingProjectNFSe={isLoadingProjectNFSe}
          />
        )}

        {activeTab === 'servicos' && (
          <ServicesAuditModule
            documentos={documentos}
            onGoToSimples={() => setActiveTab('simples')}
            onGoToImport={() => setActiveTab('importar')}
            onLoadProjectNFSe={handleLoadProjectNFSe}
            isLoadingSample={isLoadingProjectNFSe}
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
          <AccountantReportModule
            documentos={documentos}
          />
        )}

        {activeTab === 'validador' && (
          <ReceitaFederalValidatorModule
            documentos={documentos}
            prefilledKey={selectedKeyToValidate}
          />
        )}

        {activeTab === 'lc224' && (
          <LC224Module />
        )}

        {activeTab === 'tabela_ncm' && (
          <NcmConsultorModule />
        )}
      </main>

      {/* Rodapé Corporativo Sóbrio */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-6 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">IMPORTADOR GRUPO CERTIVA PARTICIPAÇÕES</span>
            <span>·</span>
            <span>Auditoria Fiscal & Simples Nacional</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Lei Complementar nº 123/2006</span>
            <span>·</span>
            <span>Leis 10.147/00, 10.485/02 e 13.097/15</span>
            <span>·</span>
            <span>EFD-Contribuições / SEFAZ</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
