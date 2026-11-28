/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Download, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Info,
  ArrowRight,
  ShieldCheck,
  Building2,
  Sparkles,
  MapPin,
  Scale
} from 'lucide-react';
import { NFeDocument, MonofasicoCategory } from '../types/fiscal';
import { formatarMoeda } from '../utils/simplesNacional';
import { exportarItensCSV } from '../utils/exportUtils';

interface ProductsAuditModuleProps {
  documentos: NFeDocument[];
  onGoToSimples: () => void;
}

export const ProductsAuditModule: React.FC<ProductsAuditModuleProps> = ({
  documentos,
  onGoToSimples,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'todos' | 'monofasicos' | 'icms_st' | 'lc224_entra' | 'lc224_nao_entra' | 'normais' | 'servicos' | 'alertas'>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todas');
  const [ufFilter, setUfFilter] = useState<string>('todas');

  // Planificar todos os itens com referência ao documento pai
  const allItems = useMemo(() => {
    return documentos.flatMap(doc => 
      doc.items.map(it => ({
        ...it,
        tipoDocumento: doc.tipoDocumento,
        nNF: doc.nNF,
        serie: doc.serie,
        emitenteNome: doc.emitente.xNome,
        emitenteCNPJ: doc.emitente.CNPJ,
        ufEmitente: doc.emitente.UF || 'GO',
        dEmi: doc.dEmiFormatted,
      }))
    );
  }, [documentos]);

  // Lista de UFs presentes no lote para filtro
  const ufsPresentes = useMemo(() => {
    const setUfs = new Set(allItems.map(it => it.ufEmitente));
    return Array.from(setUfs);
  }, [allItems]);

  // Filtragem
  const filteredItems = useMemo(() => {
    return allItems.filter(item => {
      // Filtro de texto (busca em descrição, código, NCM, CFOP, nota, emitente)
      const term = searchTerm.toLowerCase().trim();
      const matchText = 
        !term ||
        item.xProd.toLowerCase().includes(term) ||
        item.cProd.toLowerCase().includes(term) ||
        item.NCM.toLowerCase().includes(term) ||
        item.CFOP.includes(term) ||
        item.nNF.includes(term) ||
        item.emitenteNome.toLowerCase().includes(term) ||
        item.categoryLabel.toLowerCase().includes(term);

      if (!matchText) return false;

      // Filtro de tipo
      if (filterType === 'monofasicos' && !item.isMonofasico) return false;
      if (filterType === 'icms_st' && !item.isIcmsST) return false;
      if (filterType === 'lc224_entra' && !item.entraLC224) return false;
      if (filterType === 'lc224_nao_entra' && (item.entraLC224 || item.tipoDocumento === 'servico')) return false;
      if (filterType === 'normais' && (item.isMonofasico || item.isIcmsST || item.tipoDocumento === 'servico')) return false;
      if (filterType === 'servicos' && item.tipoDocumento !== 'servico') return false;
      if (filterType === 'alertas' && !item.hasAuditAlert) return false;

      // Filtro de categoria
      if (categoryFilter !== 'todas' && item.category !== categoryFilter) return false;

      // Filtro de UF
      if (ufFilter !== 'todas' && item.ufEmitente !== ufFilter) return false;

      return true;
    });
  }, [allItems, searchTerm, filterType, categoryFilter, ufFilter]);

  // Totais do conjunto geral e filtrado
  const totalValorFiltrado = filteredItems.reduce((acc, it) => acc + it.vLiquido, 0);
  const totalMonofasico = allItems.filter(it => it.isMonofasico).reduce((acc, it) => acc + it.vLiquido, 0);
  const totalIcmsST = allItems.filter(it => it.isIcmsST).reduce((acc, it) => acc + it.vLiquido, 0);
  const totalValorIcmsSTRetido = allItems.filter(it => it.isIcmsST).reduce((acc, it) => acc + ((it.vIcmsST || 0) + (it.vIcmsSTRet || 0)), 0);
  const totalServicos = allItems.filter(it => it.tipoDocumento === 'servico').reduce((acc, it) => acc + it.vLiquido, 0);
  const totalNormal = allItems.filter(it => !it.isMonofasico && !it.isIcmsST && it.tipoDocumento !== 'servico').reduce((acc, it) => acc + it.vLiquido, 0);
  const totalGeral = allItems.reduce((acc, it) => acc + it.vLiquido, 0);

  // Totais específicos da Lei Complementar nº 224/2025
  const totalBaseLC224 = allItems.filter(it => it.entraLC224).reduce((acc, it) => acc + (it.valorBaseLC224 || it.vLiquido), 0);
  const totalPisDevidoLC224 = allItems.filter(it => it.entraLC224).reduce((acc, it) => acc + (it.valorPisLC224 || (it.vLiquido * 0.00165)), 0);
  const totalCofinsDevidaLC224 = allItems.filter(it => it.entraLC224).reduce((acc, it) => acc + (it.valorCofinsLC224 || (it.vLiquido * 0.0076)), 0);
  const totalDevidoLC224 = allItems.filter(it => it.entraLC224).reduce((acc, it) => acc + (it.valorTotalDevidoLC224 || (it.vLiquido * 0.00925)), 0);

  const countMonofasicos = allItems.filter(it => it.isMonofasico).length;
  const countIcmsST = allItems.filter(it => it.isIcmsST).length;
  const countLC224Entra = allItems.filter(it => it.entraLC224).length;
  const countLC224NaoEntra = allItems.filter(it => !it.entraLC224 && it.tipoDocumento !== 'servico').length;
  const countAlertas = allItems.filter(it => it.hasAuditAlert).length;
  const countServicos = allItems.filter(it => it.tipoDocumento === 'servico').length;
  const countNormais = allItems.filter(it => !it.isMonofasico && !it.isIcmsST && it.tipoDocumento !== 'servico').length;

  const categories: { id: string; label: string }[] = [
    { id: 'todas', label: 'Todas as Categorias' },
    { id: 'medicamentos_farmaceuticos', label: 'Medicamentos & Farmacêuticos' },
    { id: 'cosmeticos_perfumaria', label: 'Cosméticos & Higiene' },
    { id: 'bebidas_frias', label: 'Bebidas Frias (Águas/Cervejas/Refrigerantes)' },
    { id: 'autodepecas_pneus', label: 'Autopeças & Pneumáticos' },
    { id: 'combustiveis_lubrificantes', label: 'Combustíveis & Lubrificantes' },
    { id: 'veiculos_maquinas', label: 'Veículos & Máquinas' },
  ];

  if (documentos.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <Info className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800 mb-1">Nenhum documento fiscal carregado</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
          Importe seus arquivos XML de NF-e, NFC-e ou NFS-e na aba de Importação para visualizar a auditoria analítica de produtos e serviços.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumo da Classificação de Produtos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">Total de Itens Auditados</span>
          <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
            {allItems.length}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Em {documentos.length} documento(s) fiscal(is)
          </span>
        </div>

        <div className="bg-white border border-emerald-200 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-emerald-800">PIS/COFINS Monofásico</span>
            <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              {totalGeral > 0 ? ((totalMonofasico / totalGeral) * 100).toFixed(1) : '0'}%
            </span>
          </div>
          <div className="text-xl font-bold text-emerald-700 font-mono tabular-nums">
            {formatarMoeda(totalMonofasico)}
          </div>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
            {countMonofasicos} itens desoneram PIS/COFINS
          </span>
        </div>

        <div className="bg-white border border-amber-200 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-amber-800">ICMS ST (Substituição)</span>
            <span className="text-[11px] font-mono font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
              {totalGeral > 0 ? ((totalIcmsST / totalGeral) * 100).toFixed(1) : '0'}%
            </span>
          </div>
          <div className="text-xl font-bold text-amber-800 font-mono tabular-nums">
            {formatarMoeda(totalIcmsST)}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-1 flex items-center justify-between">
            <span>{countIcmsST} itens ST</span>
            <span className="font-semibold text-[10px] text-amber-900 bg-amber-100/70 px-1 rounded">RCTE-GO / LC 123</span>
          </div>
        </div>

        <div className="bg-white border border-amber-300 bg-amber-50/40 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-700" />
              <span>LC 224/2025 (PIS/COFINS)</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-amber-950 bg-amber-200/90 px-1.5 py-0.5 rounded">
              0,925%
            </span>
          </div>
          <div className="text-xl font-bold text-amber-950 font-mono tabular-nums">
            {formatarMoeda(totalDevidoLC224)}
          </div>
          <div className="text-[11px] text-amber-900 mt-1 flex items-center justify-between">
            <span title="Base total de produtos que entram">Base: {formatarMoeda(totalBaseLC224)}</span>
            <span className="font-semibold text-[10px] bg-amber-200/70 px-1 rounded">{countLC224Entra} item(ns)</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">Tributação Normal</span>
          <div className="text-xl font-bold text-slate-700 font-mono tabular-nums">
            {formatarMoeda(totalNormal)}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {countNormais} itens tributados padrão no DAS
          </span>
        </div>

        <div className="bg-white border border-rose-200 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-rose-800">Alertas Fiscais</span>
            {countAlertas > 0 && (
              <span className="text-[11px] font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                Oportunidade
              </span>
            )}
          </div>
          <div className="text-xl font-bold text-rose-800 font-mono tabular-nums">
            {countAlertas}
          </div>
          <span className="text-[11px] text-rose-700 mt-1 block">
            Divergências passíveis de revisão
          </span>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Campo de Busca */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por descrição do produto, NCM, CFOP (ex: 5405), código, nota fiscal, fornecedor..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
            />
          </div>

          {/* Seletor de Categoria */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-700"
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>

          {/* Seletor de UF */}
          {ufsPresentes.length > 1 && (
            <select
              value={ufFilter}
              onChange={e => setUfFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-700 font-medium"
            >
              <option value="todas">Todas as UFs</option>
              {ufsPresentes.map(uf => (
                <option key={uf} value={uf}>UF: {uf} {uf === 'GO' ? '(Goiás)' : ''}</option>
              ))}
            </select>
          )}

          {/* Exportar CSV */}
          <button
            onClick={() => exportarItensCSV(documentos)}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV Auditoria</span>
          </button>
        </div>

        {/* Abas Segmentadas de Filtro de Tipo */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <button
            onClick={() => setFilterType('todos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'todos'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Todos os Itens ({allItems.length})
          </button>

          <button
            onClick={() => setFilterType('monofasicos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'monofasicos'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Monofásicos PIS/COFINS ({countMonofasicos})</span>
          </button>

          <button
            onClick={() => setFilterType('icms_st')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'icms_st'
                ? 'bg-amber-800 text-white shadow-2xs'
                : 'text-amber-800 hover:bg-amber-50'
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            <span>ICMS-ST Substituição Tributária ({countIcmsST})</span>
          </button>

          <button
            onClick={() => setFilterType('lc224_entra')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'lc224_entra'
                ? 'bg-amber-700 text-white shadow-2xs'
                : 'text-amber-900 hover:bg-amber-50'
            }`}
          >
            <Scale className="w-3 h-3 text-amber-600" />
            <span>LC 224/2025: Entram ({countLC224Entra})</span>
          </button>

          <button
            onClick={() => setFilterType('lc224_nao_entra')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'lc224_nao_entra'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>LC 224/2025: Não Entram ({countLC224NaoEntra})</span>
          </button>

          <button
            onClick={() => setFilterType('normais')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filterType === 'normais'
                ? 'bg-slate-700 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <XCircle className="w-3 h-3 text-slate-400" />
            <span>Mercadorias Normais ({countNormais})</span>
          </button>

          {countServicos > 0 && (
            <button
              onClick={() => setFilterType('servicos')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterType === 'servicos'
                  ? 'bg-purple-700 text-white shadow-2xs'
                  : 'text-purple-800 hover:bg-purple-50'
              }`}
            >
              <span>Serviços Prestados ({countServicos})</span>
            </button>
          )}

          {countAlertas > 0 && (
            <button
              onClick={() => setFilterType('alertas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterType === 'alertas'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-rose-800 hover:bg-rose-50'
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              <span>Inconsistências Fiscais ({countAlertas})</span>
            </button>
          )}

          <div className="ml-auto text-xs text-slate-500 font-mono">
            Filtrados: {filteredItems.length} | Total: {formatarMoeda(totalValorFiltrado)}
          </div>
        </div>
      </div>

      {/* Tabela de Produtos com Detalhes Tributários */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600">
                <th className="py-2.5 px-4 font-semibold">Produto / Descrição</th>
                <th className="py-2.5 px-4 font-semibold">NCM / CFOP</th>
                <th className="py-2.5 px-4 font-semibold text-center">Tributação (CST / CSOSN)</th>
                <th className="py-2.5 px-4 font-semibold text-center">Classificação</th>
                <th className="py-2.5 px-4 font-semibold">Enquadramento Legal / UF</th>
                <th className="py-2.5 px-4 font-semibold text-right">LC 224/2025 (PIS/COFINS)</th>
                <th className="py-2.5 px-4 font-semibold text-right">Qtd</th>
                <th className="py-2.5 px-4 font-semibold text-right">Valor Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => {
                const isDuploBeneficio = item.isMonofasico && item.isIcmsST;

                return (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-50/80 transition-colors ${
                      item.hasAuditAlert ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 max-w-sm">
                      <div className="font-semibold text-slate-900 leading-tight">
                        {item.xProd}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                        <span>Cód: {item.cProd}</span>
                        {item.cEAN && item.cEAN !== 'SEM GTIN' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>EAN: {item.cEAN}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>NF-e {item.nNF} ({item.ufEmitente})</span>
                      </div>
                      {item.hasAuditAlert && item.auditNotes.length > 0 && (
                        <div className="mt-1 flex items-start gap-1 text-[11px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{item.auditNotes[0]}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-slate-800">
                        {item.NCM ? `${item.NCM.substring(0, 4)}.${item.NCM.substring(4, 6)}.${item.NCM.substring(6)}` : 'Sem NCM'}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[11px] text-slate-600 font-semibold">CFOP {item.CFOP}</span>
                        {item.cfopST && (
                          <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-1 rounded">
                            ST
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center font-mono">
                      <div className="text-slate-800 font-medium">
                        {item.csosn ? `CSOSN ${item.csosn}` : (item.cstIcms ? `CST ICMS ${item.cstIcms}` : 'ICMS --')}
                      </div>
                      <div className="text-slate-500 text-[10px]">
                        {item.cstPis ? `PIS/COF ${item.cstPis}` : 'PIS/COF --'}
                      </div>
                      {((item.vIcmsST || 0) > 0 || (item.vIcmsSTRet || 0) > 0) && (
                        <div className="text-[10px] text-amber-800 font-bold mt-0.5 bg-amber-50 px-1 py-0.5 rounded">
                          ST: {formatarMoeda((item.vIcmsST || 0) + (item.vIcmsSTRet || 0))}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {isDuploBeneficio ? (
                        <span className="inline-flex flex-col gap-0.5 items-center">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>PIS/COF MONO</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            <ShieldCheck className="w-3 h-3 text-amber-700" />
                            <span>ICMS-ST</span>
                          </span>
                        </span>
                      ) : item.isMonofasico ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>MONOFÁSICO</span>
                        </span>
                      ) : item.isIcmsST ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <ShieldCheck className="w-3 h-3 text-amber-700" />
                          <span>ICMS-ST</span>
                        </span>
                      ) : item.tipoDocumento === 'servico' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-800 bg-purple-50 px-2 py-0.5 rounded">
                          <span>SERVIÇO</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          <span>NORMAL</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-slate-800 truncate" title={item.categoryLabel}>
                        {item.categoryLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate" title={item.legislacaoST || item.legalBasis}>
                        {item.isIcmsST ? (item.legislacaoST || 'LC 123/2006 Art. 18 § 4º-A') : item.legalBasis}
                      </div>
                      {item.ufEmitente === 'GO' && item.isIcmsST && (
                        <span className="inline-block mt-0.5 text-[10px] text-amber-800 bg-amber-100/70 font-semibold px-1 rounded">
                          RCTE-GO (Decreto 4.852/97)
                        </span>
                      )}
                      {item.entraLC224 ? (
                        <div className="mt-1">
                          <span 
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300 px-1.5 py-0.5 rounded cursor-help"
                            title={`LC 224/2025: Sujeito a PIS/COFINS de 0,925% a partir de abril/2026. ${item.motivoLC224 || ''} ${item.impactoMT_LC224 ? 'Impacto MT: ' + item.impactoMT_LC224 : ''}`}
                          >
                            <Scale className="w-2.5 h-2.5 text-amber-700" />
                            <span>LC 224: Entra (0,925%)</span>
                          </span>
                        </div>
                      ) : (
                        item.statusLC224Label && (
                          <div className="mt-0.5">
                            <span 
                              className="inline-flex items-center gap-1 text-[9px] text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded cursor-help"
                              title={`LC 224/2025: ${item.statusLC224Label}. ${item.motivoLC224 || ''}`}
                            >
                              <span>LC 224: Exceção / Não Entra</span>
                            </span>
                          </div>
                        )
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      {item.entraLC224 ? (
                        <div className="space-y-0.5">
                          <div className="font-bold text-amber-900 text-xs">
                            {formatarMoeda(item.valorTotalDevidoLC224 || (item.vLiquido * 0.00925))}
                          </div>
                          <div className="text-[10px] text-amber-700">
                            PIS (0,165%): {formatarMoeda(item.valorPisLC224 || (item.vLiquido * 0.00165))}
                          </div>
                          <div className="text-[10px] text-amber-700">
                            COF (0,76%): {formatarMoeda(item.valorCofinsLC224 || (item.vLiquido * 0.0076))}
                          </div>
                          <span className="inline-block text-[9px] bg-amber-100 text-amber-950 px-1 py-0.2 rounded font-sans font-bold">
                            SIM (0,925%)
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-xs font-bold text-emerald-700 block">
                            R$ 0,00
                          </span>
                          <span className="text-[10px] text-slate-400 font-sans block">
                            0,00% (Isento)
                          </span>
                          <span className="inline-block text-[9px] bg-emerald-50 text-emerald-800 px-1 py-0.2 rounded font-sans">
                            NÃO (Exceção)
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono text-slate-700 tabular-nums">
                      {item.qCom.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} {item.uCom}
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatarMoeda(item.vLiquido)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredItems.length === 0 && (
          <div className="py-12 text-center text-xs text-slate-500">
            Nenhum produto encontrado com os filtros selecionados.
          </div>
        )}
      </div>

      {/* Banner de Chamada para o Cálculo do Simples Nacional */}
      <div className="bg-slate-900 text-white rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Oportunidades de Economia Tributária no Simples Nacional</span>
          </h3>
          <p className="text-xs text-slate-300">
            Identificados <strong className="text-emerald-400">{formatarMoeda(totalMonofasico)}</strong> em PIS/COFINS Monofásico 
            e <strong className="text-amber-400">{formatarMoeda(totalIcmsST)}</strong> em mercadorias com ICMS Substituição Tributária (ST) 
            aptos para segregação no PGDAS-D conforme a Lei Complementar 123/2006 e a legislação estadual (RCTE-GO).
          </p>
        </div>
        <button
          onClick={onGoToSimples}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-xs transition-colors whitespace-nowrap"
        >
          <span>Abrir Apuração do Simples</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
