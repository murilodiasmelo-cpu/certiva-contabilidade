/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { 
  UploadCloud, 
  FileCode, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Trash2, 
  ExternalLink,
  ShieldCheck,
  Building2,
  FolderArchive,
  ArrowRight,
  Eye,
  Edit3,
  X,
  Save,
  Info,
  Scale
} from 'lucide-react';
import { NFeDocument, AnexoSimples, NFSeServicoData } from '../types/fiscal';
import { processarArquivosUpload, parseNFeXML } from '../utils/xmlParser';
import { SAMPLE_COMPANIES } from '../utils/sampleData';
import { formatarMoeda } from '../utils/simplesNacional';

interface ImportModuleProps {
  documentos: NFeDocument[];
  setDocumentos: React.Dispatch<React.SetStateAction<NFeDocument[]>>;
  onGoToAudit: () => void;
  onGoToServicos?: () => void;
  onGoToSimples: () => void;
  onValidateKey: (chave: string) => void;
  onLoadProjectNFSe?: () => Promise<void>;
  isLoadingProjectNFSe?: boolean;
}

export const ImportModule: React.FC<ImportModuleProps> = ({
  documentos,
  setDocumentos,
  onGoToAudit,
  onGoToServicos,
  onGoToSimples,
  onValidateKey,
  onLoadProjectNFSe,
  isLoadingProjectNFSe = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<{ fileName: string; erro: string }[]>([]);
  const [selectedDemoId, setSelectedDemoId] = useState<string | null>(null);

  // Estado para modal de inspeção / edição de nota
  const [editingDoc, setEditingDoc] = useState<NFeDocument | null>(null);
  const [editValorServicos, setEditValorServicos] = useState<string>('');
  const [editIssRetido, setEditIssRetido] = useState<boolean>(false);
  const [editAliqIss, setEditAliqIss] = useState<string>('');
  const [editAnexoSugerido, setEditAnexoSugerido] = useState<AnexoSimples>('III');
  const [editDiscriminacao, setEditDiscriminacao] = useState<string>('');

  const handleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    setUploadErrors([]);

    try {
      const { sucessos, erros } = await processarArquivosUpload(files);
      
      if (sucessos.length > 0) {
        setDocumentos(prev => {
          // Evita duplicatas pela chave ou ID
          const existingIds = new Set(prev.map(d => d.chNFe || d.id));
          const novos = sucessos.filter(d => !existingIds.has(d.chNFe || d.id));
          return [...prev, ...novos];
        });
      }

      if (erros.length > 0) {
        setUploadErrors(erros);
      }
    } catch (err: any) {
      setUploadErrors([{ fileName: 'Geral', erro: err?.message || 'Falha no processamento dos arquivos.' }]);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const carregarAmostra = (empresaId: string) => {
    setSelectedDemoId(empresaId);
    const empresa = SAMPLE_COMPANIES.find(c => c.id === empresaId);
    if (!empresa) return;

    try {
      const docsCarregados: NFeDocument[] = [];
      empresa.xmls.forEach((xmlString, idx) => {
        const doc = parseNFeXML(xmlString, `${empresa.id}_nfe_${idx + 1}.xml`);
        docsCarregados.push(doc);
      });

      setDocumentos(docsCarregados);
      setUploadErrors([]);
    } catch (err: any) {
      setUploadErrors([{ fileName: empresa.name, erro: err?.message || 'Falha ao carregar amostra' }]);
    }
  };

  const removerDocumento = (id: string) => {
    setDocumentos(prev => prev.filter(d => d.id !== id && d.chNFe !== id));
  };

  const limparTodos = () => {
    setDocumentos([]);
    setUploadErrors([]);
    setSelectedDemoId(null);
  };

  // Abrir modal de edição/inspeção de nota
  const abrirEdicao = (doc: NFeDocument) => {
    setEditingDoc(doc);
    const val = doc.servicoDetalhes?.vServicos ?? doc.totais.vNF;
    setEditValorServicos(val.toString());
    setEditIssRetido(!!doc.servicoDetalhes?.issRetido);
    setEditAliqIss(((doc.servicoDetalhes?.aliquotaISS || 0) * 100).toFixed(2));
    setEditAnexoSugerido(doc.servicoDetalhes?.anexoSugerido || 'III');
    setEditDiscriminacao(doc.servicoDetalhes?.discriminacao || '');
  };

  // Salvar alterações da nota
  const salvarAlteracoes = () => {
    if (!editingDoc) return;

    const novoValor = parseFloat(editValorServicos.replace(',', '.')) || 0;
    const novaAliq = (parseFloat(editAliqIss.replace(',', '.')) || 0) / 100;

    setDocumentos(prev => prev.map(doc => {
      if (doc.id !== editingDoc.id && doc.chNFe !== editingDoc.chNFe) {
        return doc;
      }

      // Se for serviço
      if (doc.tipoDocumento === 'servico') {
        const novosDetalhes: NFSeServicoData = {
          ...(doc.servicoDetalhes || {
            discriminacao: '',
            vServicos: 0,
            vDeducoes: 0,
            vDescIncond: 0,
            vDescCond: 0,
            vBC: 0,
            aliquotaISS: 0,
            vISS: 0,
            issRetido: false,
          }),
          discriminacao: editDiscriminacao,
          vServicos: novoValor,
          vBC: Math.max(0, novoValor - (doc.servicoDetalhes?.vDeducoes ?? 0) - (doc.servicoDetalhes?.vDescIncond ?? 0)),
          aliquotaISS: novaAliq,
          vISS: novoValor * novaAliq,
          issRetido: editIssRetido,
          anexoSugerido: editAnexoSugerido,
        };

        const novosItems = doc.items.map(it => ({
          ...it,
          vUnCom: novoValor,
          vProd: novoValor,
          vLiquido: novoValor,
          xProd: `[SERVIÇO] ${editDiscriminacao.substring(0, 140)}`,
          categoryLabel: `Serviço (${editAnexoSugerido === 'IV' ? 'Anexo IV' : editAnexoSugerido === 'V' ? 'Anexo V / Fator R' : 'Anexo III'})`,
          auditNotes: [
            editIssRetido
              ? 'ISS com retenção na fonte pelo tomador. Desonerar parcela de ISS do DAS no Simples Nacional.'
              : 'ISS devido e recolhido de forma unificada na guia DAS do Simples Nacional.'
          ],
        }));

        return {
          ...doc,
          totais: {
            ...doc.totais,
            vNF: novoValor,
            totalServicos: novoValor,
            vISS: novoValor * novaAliq,
          },
          servicoDetalhes: novosDetalhes,
          items: novosItems,
        };
      }

      return doc;
    }));

    setEditingDoc(null);
  };

  // Totais agregados
  const totalProdutos = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + d.totais.vNF, 0);

  const totalServicos = documentos
    .filter(d => d.tipoDocumento === 'servico')
    .reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos ?? d.totais.vNF), 0);

  const totalFaturamento = totalProdutos + totalServicos;

  const totalMonofasico = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + d.totais.totalMonofasico, 0);

  const totalIcmsST = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + (d.totais.totalIcmsST || 0), 0);

  const totalValorIcmsSTRetido = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + (d.totais.totalValorIcmsSTRetido || 0), 0);

  const totalBaseLC224 = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + (d.totais.totalBaseLC224 || 0), 0);

  const totalDevidoLC224 = documentos
    .filter(d => d.tipoDocumento !== 'servico')
    .reduce((acc, d) => acc + (d.totais.totalDevidoLC224 || 0), 0);

  const totalItens = documentos.reduce((acc, d) => acc + d.items.length, 0);

  const percentualMonofasico = totalProdutos > 0 
    ? (totalMonofasico / totalProdutos) * 100 
    : 0;

  const percentualST = totalProdutos > 0 
    ? (totalIcmsST / totalProdutos) * 100 
    : 0;

  const countNotasProduto = documentos.filter(d => d.tipoDocumento !== 'servico').length;
  const countNotasServico = documentos.filter(d => d.tipoDocumento === 'servico').length;
  const countNotasComST = documentos.filter(d => (d.totais.totalIcmsST || 0) > 0).length;
  const countNotasComLC224 = documentos.filter(d => (d.totais.totalBaseLC224 || 0) > 0).length;

  return (
    <div className="space-y-6">
      {/* Área de Dropzone e Upload */}
      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/50'
            : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xml,.zip"
          multiple
          className="hidden"
          onChange={e => e.target.files && handleFiles(e.target.files)}
        />
        <div className="max-w-md mx-auto flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 mb-4 shadow-2xs">
            <UploadCloud className="w-7 h-7" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            Arraste seus XMLs de NF-e, NFC-e, NFS-e ou arquivo .ZIP aqui
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Compatível com todos os municípios (ABRASF 1.0/2.0, NFS-e Nacional SPED, Paulistana, Carioca, Betha, IPM, etc.)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isProcessing}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition-colors"
            >
              {isProcessing ? 'Processando Documentos...' : 'Selecionar Arquivos XML / ZIP'}
            </button>
            {onLoadProjectNFSe && countNotasServico === 0 && (
              <button
                type="button"
                disabled={isLoadingProjectNFSe}
                onClick={e => {
                  e.stopPropagation();
                  onLoadProjectNFSe();
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                {isLoadingProjectNFSe ? 'Carregando...' : 'Carregar 4 NFS-e do Lote (678–681)'}
              </button>
            )}
          </div>
          <div className="mt-4 flex flex-wrap justify-center items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <FileCode className="w-3.5 h-3.5" /> NF-e / NFC-e Produtos
            </span>
            <span className="flex items-center gap-1">
              <FileCode className="w-3.5 h-3.5 text-purple-500" /> NFS-e Nacional / ABRASF
            </span>
            <span className="flex items-center gap-1">
              <FolderArchive className="w-3.5 h-3.5" /> Arquivos .ZIP em Lote
            </span>
          </div>
        </div>
      </div>

      {/* Alertas de Erros de Processamento */}
      {uploadErrors.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-semibold mb-1 text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Avisos de processamento em {uploadErrors.length} arquivo(s):</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-amber-700">
            {uploadErrors.map((err, idx) => (
              <li key={idx}>
                <span className="font-mono font-medium">{err.fileName}</span>: {err.erro}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resumo Gerencial dos Documentos Importados */}
      {documentos.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Lote Importado: {documentos.length} {documentos.length === 1 ? 'Nota Fiscal' : 'Notas Fiscais'}
              </h2>
              <span className="text-xs text-slate-500">
                Processamento concluído com segregação de mercadorias e prestação de serviços
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={limparTodos}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 hover:text-rose-800 hover:bg-rose-50 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar Lote</span>
              </button>
              {countNotasServico > 0 && onGoToServicos && (
                <button
                  onClick={onGoToServicos}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md shadow-2xs transition-colors"
                >
                  <span>Auditar Anexos NFS-e ({countNotasServico})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {countNotasProduto > 0 && (
                <button
                  onClick={onGoToAudit}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md shadow-2xs transition-colors"
                >
                  <span>Auditar Produtos ({totalItens})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Cards de Métricas do Lote */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 block mb-1">Faturamento Consolidado</span>
              <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                {formatarMoeda(totalFaturamento)}
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                {documentos.length} documento(s)
              </span>
            </div>

            <div className="bg-white border border-indigo-200 rounded-xl p-4 shadow-2xs">
              <span className="text-xs font-medium text-indigo-800 block mb-1">Receita Produtos</span>
              <div className="text-xl font-bold text-indigo-900 font-mono tabular-nums">
                {formatarMoeda(totalProdutos)}
              </div>
              <span className="text-[11px] text-indigo-600 mt-1 block">
                {countNotasProduto} NF-e / NFC-e
              </span>
            </div>

            <div className="bg-white border border-purple-200 rounded-xl p-4 shadow-2xs">
              <span className="text-xs font-medium text-purple-800 block mb-1">Receita Serviços</span>
              <div className="text-xl font-bold text-purple-900 font-mono tabular-nums">
                {formatarMoeda(totalServicos)}
              </div>
              <span className="text-[11px] text-purple-600 mt-1 block">
                {countNotasServico} NFS-e
              </span>
            </div>

            <div className="bg-white border border-emerald-200 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-emerald-800">Monofásico</span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  {percentualMonofasico.toFixed(1)}%
                </span>
              </div>
              <div className="text-xl font-bold text-emerald-700 font-mono tabular-nums">
                {formatarMoeda(totalMonofasico)}
              </div>
              <span className="text-[11px] text-emerald-600 mt-1 block">
                Desonera PIS/COFINS
              </span>
            </div>

            <div className="bg-white border border-amber-200 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-amber-800">ICMS-ST (Substituição)</span>
                <span className="text-xs font-mono font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                  {percentualST.toFixed(1)}%
                </span>
              </div>
              <div className="text-xl font-bold text-amber-800 font-mono tabular-nums">
                {formatarMoeda(totalIcmsST)}
              </div>
              <div className="text-[11px] text-amber-700 mt-1 flex items-center justify-between">
                <span>Retido: {formatarMoeda(totalValorIcmsSTRetido)}</span>
                <span className="font-semibold text-amber-900 bg-amber-100 px-1 rounded text-[10px]">RCTE-GO</span>
              </div>
            </div>

            <div className="bg-white border border-amber-300 bg-amber-50/50 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-amber-700" />
                  <span>LC 224/2025</span>
                </span>
                <span className="text-[10px] font-mono font-bold text-amber-950 bg-amber-200/90 px-1.5 py-0.5 rounded">
                  0,925%
                </span>
              </div>
              <div className="text-xl font-bold text-amber-950 font-mono tabular-nums">
                {formatarMoeda(totalDevidoLC224)}
              </div>
              <div className="text-[11px] text-amber-800 mt-1 flex items-center justify-between">
                <span title="Faturamento de produtos com corte de 10%">Base: {formatarMoeda(totalBaseLC224)}</span>
                <span className="font-semibold text-amber-950 bg-amber-200/70 px-1 rounded text-[10px]">{countNotasComLC224} nota(s)</span>
              </div>
            </div>
          </div>

          {/* Tabela de Notas Fiscais Importadas */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Documentos Fiscais Carregados ({documentos.length})
              </h3>
              <span className="text-xs text-slate-500 font-mono">
                {countNotasProduto} NF-e/NFC-e · {countNotasServico} NFS-e
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500">
                    <th className="py-2.5 px-4 font-semibold">Documento / Tipo</th>
                    <th className="py-2.5 px-4 font-semibold">Data Emissão</th>
                    <th className="py-2.5 px-4 font-semibold">Emitente / Prestador</th>
                    <th className="py-2.5 px-4 font-semibold text-center">Enquadramento</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Itens</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Benefício Fiscal / ISS</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Valor Total</th>
                    <th className="py-2.5 px-4 font-semibold text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documentos.map(doc => {
                    const valorTotalExibicao = doc.tipoDocumento === 'servico'
                      ? (doc.servicoDetalhes?.vServicos ?? doc.totais.vNF)
                      : doc.totais.vNF;

                    const isValorZero = valorTotalExibicao <= 0;

                    return (
                      <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            {doc.tipoDocumento === 'servico' ? (
                              <span className="bg-purple-100 text-purple-900 px-2 py-0.5 rounded text-[11px] font-bold">
                                NFS-e nº {doc.nNF}
                              </span>
                            ) : (
                              <span className="bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded text-[11px] font-bold">
                                {doc.mod === '65' ? 'NFC-e' : 'NF-e'} nº {doc.nNF}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500 font-mono">série {doc.serie}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs mt-0.5" title={doc.servicoDetalhes?.discriminacao || doc.chNFe}>
                            {doc.tipoDocumento === 'servico' 
                              ? doc.servicoDetalhes?.discriminacao || 'Prestação de Serviços'
                              : (doc.chNFe ? `${doc.chNFe.substring(0, 10)}...${doc.chNFe.substring(34)}` : 'Sem chave')}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-slate-600 font-mono whitespace-nowrap">
                          {doc.dEmiFormatted || 'Data não inf.'}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900 flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[200px]" title={doc.emitente.xNome}>
                              {doc.emitente.xNome}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            CNPJ: {doc.emitente.CNPJ} {doc.emitente.UF ? `(${doc.emitente.UF})` : ''}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          {doc.tipoDocumento === 'servico' ? (
                            <div className="space-y-0.5 text-left inline-block">
                              <div className="text-[11px] font-semibold text-slate-900">
                                {doc.servicoDetalhes?.auditoriaSimples?.sujeitoFatorR
                                  ? 'Anexo III (Fator R) ou V'
                                  : `Anexo ${doc.servicoDetalhes?.auditoriaSimples?.anexoComFatorR || doc.servicoDetalhes?.anexoSugerido || 'III'}`}
                              </div>
                              <div className="text-[10px] font-mono text-slate-500">
                                {doc.servicoDetalhes?.auditoriaSimples?.cnaePrincipal
                                  ? `CNAE ${doc.servicoDetalhes.auditoriaSimples.cnaePrincipal}`
                                  : 'Serviço'}
                                {doc.servicoDetalhes?.cTribNac ? ` · ${doc.servicoDetalhes.cTribNac}` : ''}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                              <span>Comércio (Anexo I)</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-slate-700">
                          {doc.items.length}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-medium tabular-nums">
                          {doc.tipoDocumento === 'servico' ? (
                            doc.servicoDetalhes?.issRetido ? (
                              <span className="text-purple-700 font-semibold text-[11px] bg-purple-50 px-1.5 py-0.5 rounded">
                                ISS Retido Fonte
                              </span>
                            ) : (
                              <span className="text-slate-500 text-[11px]">ISS no Simples</span>
                            )
                          ) : (
                            <div className="space-y-0.5">
                              {doc.totais.totalMonofasico > 0 && (
                                <div className="text-emerald-700 font-bold text-[11px]" title="PIS/COFINS Monofásico">
                                  {formatarMoeda(doc.totais.totalMonofasico)} <span className="text-[10px] font-normal text-emerald-600">(Mono)</span>
                                </div>
                              )}
                              {doc.totais.totalIcmsST > 0 && (
                                <div className="text-amber-800 font-bold text-[11px]" title={`ICMS-ST: ${formatarMoeda(doc.totais.totalIcmsST)}`}>
                                  {formatarMoeda(doc.totais.totalIcmsST)} <span className="text-[10px] font-semibold text-amber-900 bg-amber-100 px-1 rounded">ST {doc.emitente.UF || 'GO'}</span>
                                </div>
                              )}
                              {(doc.totais.totalBaseLC224 || 0) > 0 && (
                                <div className="text-rose-700 font-bold text-[11px]" title={`Base LC 224/2025: ${formatarMoeda(doc.totais.totalBaseLC224 || 0)} | PIS/COFINS devido (0,925%): ${formatarMoeda(doc.totais.totalDevidoLC224 || 0)}`}>
                                  {formatarMoeda(doc.totais.totalDevidoLC224 || 0)} <span className="text-[10px] font-semibold text-rose-800 bg-rose-100 px-1 rounded">LC 224 (0,925%)</span>
                                </div>
                              )}
                              {doc.totais.totalMonofasico === 0 && (!doc.totais.totalIcmsST || doc.totais.totalIcmsST === 0) && (!doc.totais.totalBaseLC224 || doc.totais.totalBaseLC224 === 0) && (
                                <span className="text-slate-400 text-[11px]">Tributação Normal</span>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                          {isValorZero ? (
                            <button
                              onClick={() => abrirEdicao(doc)}
                              className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-semibold transition-colors"
                              title="Clique para ajustar ou informar o valor desta nota"
                            >
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>R$ 0,00 (Ajustar)</span>
                            </button>
                          ) : (
                            <span className="text-slate-900">
                              {formatarMoeda(valorTotalExibicao)}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              title="Ver Detalhes / Editar Informações"
                              onClick={() => abrirEdicao(doc)}
                              className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {doc.chNFe && doc.tipoDocumento !== 'servico' && (
                              <button
                                title="Validar chave na Receita Federal"
                                onClick={() => onValidateKey(doc.chNFe)}
                                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              title="Remover documento"
                              onClick={() => removerDocumento(doc.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhes e Edição da Nota Fiscal */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold">
                  {editingDoc.tipoDocumento === 'servico' ? 'NFS-e de Serviços' : 'NF-e de Produtos'} nº {editingDoc.nNF}
                </h3>
              </div>
              <button
                onClick={() => setEditingDoc(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Prestador / Emitente:</span>
                    <span className="font-semibold text-slate-800">{editingDoc.emitente.xNome}</span>
                    <span className="font-mono text-slate-500 block text-[11px]">CNPJ: {editingDoc.emitente.CNPJ}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tomador:</span>
                    <span className="font-semibold text-slate-800">{editingDoc.destinatario.xNome}</span>
                    <span className="font-mono text-slate-500 block text-[11px]">Doc: {editingDoc.destinatario.CNPJorCPF || 'Não informado'}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-mono">
                  Arquivo: {editingDoc.fileName} · Série {editingDoc.serie}
                </div>
              </div>

              {/* Campos Editáveis para Serviços */}
              {editingDoc.tipoDocumento === 'servico' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Valor dos Serviços Prestados (R$):
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={editValorServicos}
                      onChange={e => setEditValorServicos(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Ex: 3500.00"
                    />
                    <span className="text-[11px] text-slate-400 mt-0.5 block">
                      Altere o valor caso a nota contenha formato municipal customizado.
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Alíquota ISS (%):
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={editAliqIss}
                        onChange={e => setEditAliqIss(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono text-slate-900"
                        placeholder="Ex: 2.00 ou 5.00"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Enquadramento Sugerido:
                      </label>
                      <select
                        value={editAnexoSugerido}
                        onChange={e => setEditAnexoSugerido(e.target.value as AnexoSimples)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white"
                      >
                        <option value="III">Anexo III (Geral / TI)</option>
                        <option value="IV">Anexo IV (Construção / Vigilância)</option>
                        <option value="V">Anexo V / Fator R (Intelectuais)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editIssRetido}
                        onChange={e => setEditIssRetido(e.target.checked)}
                        className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                      />
                      <div>
                        <span className="font-semibold text-purple-900">ISS Retido na Fonte pelo Tomador</span>
                        <p className="text-[11px] text-purple-700">
                          Ao marcar, o Simples Nacional desonera a parcela de ISS do DAS, evitando bitributação municipal.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Discriminação do Serviço:
                    </label>
                    <textarea
                      rows={3}
                      value={editDiscriminacao}
                      onChange={e => setEditDiscriminacao(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-sans"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
                    <span className="font-semibold text-indigo-900 block mb-1">Nota Fiscal de Mercadorias (SEFAZ - {editingDoc.emitente.UF || 'GO'})</span>
                    <p className="text-[11px] text-indigo-700">
                      Esta nota contém {editingDoc.items.length} itens auditados com classificação de PIS/COFINS monofásico e análise de Substituição Tributária (ICMS-ST).
                    </p>
                  </div>
                  <div className="font-mono text-xs space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Valor Produtos:</span>
                      <span className="font-bold">{formatarMoeda(editingDoc.totais.vProd)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Valor Monofásico PIS/COFINS:</span>
                      <span className="font-bold text-emerald-700">{formatarMoeda(editingDoc.totais.totalMonofasico)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Faturamento c/ ICMS-ST (Segregação DAS):</span>
                      <span className="font-bold text-amber-800">{formatarMoeda(editingDoc.totais.totalIcmsST || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Valor ICMS-ST Retido/Destacado:</span>
                      <span className="font-bold text-amber-900">{formatarMoeda(editingDoc.totais.totalValorIcmsSTRetido || 0)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-1.5">
                      <span className="text-slate-700 font-bold">Valor Total NF:</span>
                      <span className="font-bold text-slate-900">{formatarMoeda(editingDoc.totais.vNF)}</span>
                    </div>
                  </div>

                  {(editingDoc.totais.totalIcmsST || 0) > 0 && (
                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-900 space-y-1">
                      <span className="font-bold block">Enquadramento ICMS-ST ({editingDoc.emitente.UF === 'GO' ? 'Goiás - RCTE-GO' : 'Legislação Geral'}):</span>
                      <p>
                        Itens com CFOPs de Substituição Tributária identificados (ex: 5.405 / CSOSN 500). 
                        Conforme <strong>LC nº 123/2006, art. 18, § 4º-A, inciso I</strong> e <strong>RCTE-GO Anexo VIII (Decreto nº 4.852/1997)</strong>, a receita de <strong>{formatarMoeda(editingDoc.totais.totalIcmsST || 0)}</strong> deve ser declarada como "Com Substituição Tributária de ICMS" no PGDAS-D, desonerando a parcela de ICMS da guia DAS.
                      </p>
                    </div>
                  )}

                  {(editingDoc.totais.totalBaseLC224 || 0) > 0 ? (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-900 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1.5 text-rose-900">
                          <Scale className="w-3.5 h-3.5 text-rose-600" />
                          Lei Complementar nº 224/2025 (PIS/COFINS Reonerado):
                        </span>
                        <span className="font-bold font-mono text-rose-700 bg-white px-2 py-0.5 rounded border border-rose-200">
                          Devido: {formatarMoeda(editingDoc.totais.totalDevidoLC224 || 0)}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 bg-white/70 p-2 rounded-lg font-mono text-[10px]">
                        <div>
                          <span className="text-slate-500 block">Base Tributável:</span>
                          <span className="font-bold text-slate-800">{formatarMoeda(editingDoc.totais.totalBaseLC224 || 0)}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">PIS Devido (0,165%):</span>
                          <span className="font-bold text-rose-700">{formatarMoeda(editingDoc.totais.totalPisDevidoLC224 || 0)}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">COFINS Devido (0,76%):</span>
                          <span className="font-bold text-rose-700">{formatarMoeda(editingDoc.totais.totalCofinsDevidaLC224 || 0)}</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-rose-800 space-y-1">
                        <p>
                          <strong>Itens sujeitos à LC 224:</strong> {editingDoc.items.filter(i => i.entraLC224).map(i => `${i.xProd} (${formatarMoeda(i.valorTotalDevidoLC224 || 0)})`).join(', ') || 'Nenhum item específico'}.
                        </p>
                        <p className="text-slate-600 italic">
                          Corte linear de 10% da desoneração federal (Lei 10.925/2004). Alíquota residual não-cumulativa de 0,925% a partir de 01/04/2026.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span><strong>LC nº 224/2025:</strong> Nenhum produto desta nota entra na reoneração (Cesta Básica, Exportação Imune ou Geral).</span>
                      </div>
                      <span className="font-semibold text-emerald-700 text-[10px] bg-emerald-100 px-2 py-0.5 rounded">R$ 0,00</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200/50 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={salvarAlteracoes}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Alterações</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
