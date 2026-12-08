/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  Download,
  ArrowRight,
  Scale,
  BookOpen,
  UploadCloud,
  MapPin,
  Globe,
  Loader2,
  X,
} from 'lucide-react';
import { NFeDocument, RegimeAnexoServico } from '../types/fiscal';
import { REGRAS_SERVICOS_SIMPLES, auditarServicoNFSe } from '../utils/nfseAnexoDatabase';
import {
  calcularAliquotaEfetiva,
  calcularFatorR,
  formatarMoeda,
  formatarPorcentagem,
} from '../utils/simplesNacional';
import { exportarServicosNFSeCSV } from '../utils/exportUtils';
import { parseBrazilianNumber } from '../utils/xmlParser';
import {
  MunicipioIBGEResult,
  consultarMunicipiosIBGELote,
  getMunicipioIBGESync,
  normalizarCodigoIBGE,
  normalizarNomeMunicipio,
} from '../utils/ibgeMunicipios';

interface ServicesAuditModuleProps {
  documentos: NFeDocument[];
  onGoToSimples: () => void;
  onGoToImport: () => void;
}

export const ServicesAuditModule: React.FC<ServicesAuditModuleProps> = ({
  documentos,
  onGoToSimples,
  onGoToImport,
}) => {
  const [subView, setSubView] = useState<'auditoria' | 'consulta_cnae'>('auditoria');
  const [searchTerm, setSearchTerm] = useState('');
  const [regimeFilter, setRegimeFilter] = useState<'todos' | RegimeAnexoServico | 'alertas'>('todos');
  const [municipioFilter, setMunicipioFilter] = useState<string>('todos');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [cnaeSearch, setCnaeSearch] = useState('');
  const [municipiosIBGE, setMunicipiosIBGE] = useState<Record<string, MunicipioIBGEResult>>({});
  const [loadingIBGE, setLoadingIBGE] = useState(false);

  // Parâmetros interativos de Fator R para auditar o impacto em tempo real nas NFS-e
  const docsServicos = useMemo(
    () => documentos.filter(d => d.tipoDocumento === 'servico'),
    [documentos]
  );

  // Consulta códigos cLocPrestacao na base pública do IBGE para comparação e validação
  useEffect(() => {
    const codigos = Array.from(
      new Set(
        docsServicos
          .map(d => normalizarCodigoIBGE(d.servicoDetalhes?.cLocPrestacao))
          .filter(c => c.length === 7)
      )
    );

    if (codigos.length === 0) {
      setMunicipiosIBGE({});
      setLoadingIBGE(false);
      return;
    }

    const iniciais: Record<string, MunicipioIBGEResult> = {};
    codigos.forEach(c => {
      iniciais[c] = getMunicipioIBGESync(c);
    });
    setMunicipiosIBGE(prev => ({ ...prev, ...iniciais }));

    let active = true;
    setLoadingIBGE(true);
    consultarMunicipiosIBGELote(codigos)
      .then(res => {
        if (active) {
          setMunicipiosIBGE(prev => ({ ...prev, ...res }));
        }
      })
      .finally(() => {
        if (active) setLoadingIBGE(false);
      });

    return () => {
      active = false;
    };
  }, [docsServicos]);

  useEffect(() => {
    setMunicipioFilter('todos');
  }, [docsServicos.length]);

  const totalServicos = useMemo(
    () => docsServicos.reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos ?? d.totais.vNF), 0),
    [docsServicos]
  );

  const [rbt12Input, setRbt12Input] = useState<string>('0');
  const [fs12Input, setFs12Input] = useState<string>('0');

  useEffect(() => {
    if (totalServicos > 0) {
      const anualEstimado = Math.max(180000, Math.round(totalServicos * 12));
      setRbt12Input(anualEstimado.toString());
      setFs12Input(Math.round(anualEstimado * 0.3).toString());
    } else {
      setRbt12Input('0');
      setFs12Input('0');
    }
  }, [totalServicos]);

  // Enriquece cada NFS-e garantindo que sempre tenha auditoriaSimples calculada
  const servicosAuditados = useMemo(() => {
    return docsServicos.map(doc => {
      const det = doc.servicoDetalhes;
      const auditoria =
        det?.auditoriaSimples ||
        auditarServicoNFSe({
          cTribNac: det?.cTribNac,
          xTribNac: det?.xTribNac,
          itemListaServico: det?.itemListaServico,
          xTribMun: det?.xTribMun,
          cNBS: det?.cNBS,
          xNBS: det?.xNBS,
          discriminacao: det?.discriminacao,
          issRetido: det?.issRetido,
          aliquotaISS: det?.aliquotaISS,
          pTotTribSN: det?.pTotTribSN,
          opSimpNac: det?.opSimpNac,
          tomadorCNPJ: doc.destinatario.CNPJorCPF,
          tomadorNome: doc.destinatario.xNome,
        });
      const valor = det?.vServicos ?? doc.totais.vNF;
      return { doc, det, auditoria, valor };
    });
  }, [docsServicos]);

  const rbt12Num = Math.max(1, parseBrazilianNumber(rbt12Input));
  const fs12Num = Math.max(0, parseBrazilianNumber(fs12Input));
  const fatorR = useMemo(() => calcularFatorR(fs12Num, rbt12Num), [fs12Num, rbt12Num]);

  const aliqAnexoIII = useMemo(() => calcularAliquotaEfetiva(rbt12Num, 'III'), [rbt12Num]);
  const aliqAnexoIV = useMemo(() => calcularAliquotaEfetiva(rbt12Num, 'IV'), [rbt12Num]);
  const aliqAnexoV = useMemo(() => calcularAliquotaEfetiva(rbt12Num, 'V'), [rbt12Num]);

  // Totais por regime de enquadramento
  const resumoRegimes = useMemo(() => {
    let valorFatorR = 0;
    let countFatorR = 0;
    let valorAnexoIIIDireto = 0;
    let countAnexoIIIDireto = 0;
    let valorAnexoIV = 0;
    let countAnexoIV = 0;
    let totalISS = 0;
    let valorIssRetido = 0;
    let countAlertas = 0;

    servicosAuditados.forEach(({ det, auditoria, valor }) => {
      totalISS += det?.vISS || 0;
      if (det?.issRetido) valorIssRetido += valor;
      if (auditoria.alertas.length > 0) countAlertas++;

      if (auditoria.regime === 'III_FATOR_R') {
        valorFatorR += valor;
        countFatorR++;
      } else if (auditoria.regime === 'IV_DIRETO') {
        valorAnexoIV += valor;
        countAnexoIV++;
      } else {
        valorAnexoIIIDireto += valor;
        countAnexoIIIDireto++;
      }
    });

    const dasFatorRNoIII = valorFatorR * aliqAnexoIII.aliquotaEfetiva;
    const dasFatorRNoV = valorFatorR * aliqAnexoV.aliquotaEfetiva;
    const economiaMensalFatorR = Math.max(0, dasFatorRNoV - dasFatorRNoIII);

    return {
      valorFatorR,
      countFatorR,
      valorAnexoIIIDireto,
      countAnexoIIIDireto,
      valorAnexoIV,
      countAnexoIV,
      totalISS,
      valorIssRetido,
      countAlertas,
      dasFatorRNoIII,
      dasFatorRNoV,
      economiaMensalFatorR,
    };
  }, [servicosAuditados, aliqAnexoIII, aliqAnexoV]);

  // Relação consolidada de NFS-e agrupadas por Município da Prestação do Serviço (<cLocPrestacao>)
  const relacaoPorMunicipio = useMemo(() => {
    interface GrupoMunicipio {
      chave: string;
      codigoIBGE: string;
      ibge: MunicipioIBGEResult;
      xLocPrestacaoXML: string;
      statusComparacao: 'conferido' | 'divergente' | 'sem_xloc' | 'nao_encontrado';
      difereDoPrestador: boolean;
      quantidade: number;
      totalServicos: number;
      totalISS: number;
      notas: {
        docId: string;
        nNF: string;
        dCompet: string;
        valor: number;
        tomador: string;
        prestador: string;
      }[];
    }

    const grupos = new Map<string, GrupoMunicipio>();

    servicosAuditados.forEach(({ doc, det, valor }) => {
      const cod = normalizarCodigoIBGE(det?.cLocPrestacao);
      const chave = cod || 'NAO_INFORMADO';
      const ibge = cod ? municipiosIBGE[cod] || getMunicipioIBGESync(cod) : getMunicipioIBGESync('');
      const xmlXLoc = det?.xLocPrestacao || '';

      let statusComparacao: GrupoMunicipio['statusComparacao'] = 'nao_encontrado';
      if (ibge.validadoIBGE) {
        if (!xmlXLoc) {
          statusComparacao = 'sem_xloc';
        } else if (normalizarNomeMunicipio(ibge.nome) === normalizarNomeMunicipio(xmlXLoc)) {
          statusComparacao = 'conferido';
        } else {
          statusComparacao = 'divergente';
        }
      }

      const emitMunNorm = normalizarNomeMunicipio(doc.emitente.xMun);
      const ibgeNorm = normalizarNomeMunicipio(ibge.nome);
      const difereDoPrestador = Boolean(
        ibge.validadoIBGE && emitMunNorm && ibgeNorm && emitMunNorm !== ibgeNorm
      );

      const notaItem = {
        docId: doc.id,
        nNF: doc.nNF,
        dCompet: det?.dCompet || doc.dEmiFormatted.substring(0, 10),
        valor,
        tomador: doc.destinatario.xNome,
        prestador: doc.emitente.xFant || doc.emitente.xNome,
      };

      const existing = grupos.get(chave);
      if (existing) {
        existing.quantidade += 1;
        existing.totalServicos += valor;
        existing.totalISS += det?.vISS || 0;
        if (!existing.xLocPrestacaoXML && xmlXLoc) existing.xLocPrestacaoXML = xmlXLoc;
        if (difereDoPrestador) existing.difereDoPrestador = true;
        existing.notas.push(notaItem);
      } else {
        grupos.set(chave, {
          chave,
          codigoIBGE: cod,
          ibge,
          xLocPrestacaoXML: xmlXLoc,
          statusComparacao,
          difereDoPrestador,
          quantidade: 1,
          totalServicos: valor,
          totalISS: det?.vISS || 0,
          notas: [notaItem],
        });
      }
    });

    return Array.from(grupos.values()).sort((a, b) => b.totalServicos - a.totalServicos);
  }, [servicosAuditados, municipiosIBGE]);

  // Filtragem da tabela de NFS-e
  const filteredServicos = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return servicosAuditados.filter(({ doc, det, auditoria }) => {
      const codIBGE = normalizarCodigoIBGE(det?.cLocPrestacao);
      const chaveMun = codIBGE || 'NAO_INFORMADO';
      if (municipioFilter !== 'todos' && chaveMun !== municipioFilter) {
        return false;
      }

      const ibge = codIBGE ? municipiosIBGE[codIBGE] || getMunicipioIBGESync(codIBGE) : undefined;
      const matchText =
        !term ||
        doc.nNF.toLowerCase().includes(term) ||
        doc.emitente.xNome.toLowerCase().includes(term) ||
        (doc.emitente.xFant || '').toLowerCase().includes(term) ||
        doc.destinatario.xNome.toLowerCase().includes(term) ||
        (det?.discriminacao || '').toLowerCase().includes(term) ||
        (det?.cTribNac || '').toLowerCase().includes(term) ||
        (det?.xTribNac || '').toLowerCase().includes(term) ||
        (det?.cNBS || '').toLowerCase().includes(term) ||
        codIBGE.includes(term) ||
        (ibge?.nomeUF || '').toLowerCase().includes(term) ||
        (det?.xLocPrestacao || '').toLowerCase().includes(term) ||
        auditoria.codigoLC116.toLowerCase().includes(term) ||
        auditoria.cnaePrincipal.toLowerCase().includes(term) ||
        auditoria.cnaeCodigoNumerico.includes(term) ||
        auditoria.cnaeDescricao.toLowerCase().includes(term);

      if (!matchText) return false;
      if (regimeFilter === 'alertas') return auditoria.alertas.length > 0;
      if (regimeFilter !== 'todos') return auditoria.regime === regimeFilter;
      return true;
    });
  }, [servicosAuditados, searchTerm, regimeFilter, municipioFilter, municipiosIBGE]);

  // Filtragem da tabela de consulta CNAE / LC 116
  const filteredRegras = useMemo(() => {
    const q = cnaeSearch.toLowerCase().trim();
    if (!q) return REGRAS_SERVICOS_SIMPLES;
    return REGRAS_SERVICOS_SIMPLES.filter(
      r =>
        r.codigoLC116.toLowerCase().includes(q) ||
        r.cnaePrincipal.toLowerCase().includes(q) ||
        r.cnaeCodigoNumerico.includes(q) ||
        r.cnaeDescricao.toLowerCase().includes(q) ||
        r.descricaoLC116.toLowerCase().includes(q) ||
        r.categoriaServico.toLowerCase().includes(q) ||
        r.prefixosCTribNac.some(p => p.includes(q)) ||
        r.palavrasChave.some(kw => kw.includes(q))
    );
  }, [cnaeSearch]);

  // Amostra do primeiro documento para o Raio-X do Layout XML
  const amostraLayout = servicosAuditados[0];

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Workspace + Seletor de Sub-visão */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">Auditoria Fiscal de NFS-e</span>
              <span aria-hidden="true">·</span>
              <span>LC 116/2003 &amp; cTribNac</span>
              <span aria-hidden="true">·</span>
              <span>LC 123/2006 (Anexos III, IV, V e Fator R)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Enquadramento de Serviços no Simples Nacional
            </h1>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Leitura automática das tags de serviço do XML da NFS-e (<code className="font-mono text-slate-800">cTribNac</code>,{' '}
              <code className="font-mono text-slate-800">xTribNac</code>, <code className="font-mono text-slate-800">cNBS</code> e{' '}
              <code className="font-mono text-slate-800">ItemListaServico</code>) com correlação de CNAE e definição de Anexo (III, IV ou V / Fator R).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Controle Segmentado de Visão */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSubView('auditoria')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  subView === 'auditoria'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Notas Auditadas ({docsServicos.length})
              </button>
              <button
                type="button"
                onClick={() => setSubView('consulta_cnae')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  subView === 'consulta_cnae'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tabela CNAE / LC 116 → Anexo
              </button>
            </div>

            {docsServicos.length > 0 && (
              <button
                type="button"
                onClick={() => exportarServicosNFSeCSV(docsServicos, fatorR.atingeFatorR, municipiosIBGE)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGoToSimples}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Simular DAS Completo</span>
            </button>
          </div>
        </div>
      </div>

      {/* SUB-VISÃO 1: AUDITORIA DAS NFS-e IMPORTADAS */}
      {subView === 'auditoria' && (
        <>
          {docsServicos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900">
                  Nenhuma NFS-e de serviços carregada no lote atual
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Importe arquivos XML de NFS-e (Padrão Nacional SPED, ISSNET, ABRASF ou pacotes .ZIP) para auditar automaticamente o enquadramento no Simples Nacional, CNAE e Fator R.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onGoToImport}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#09273E] hover:bg-[#103A5C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Importar XMLs de NFS-e</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Faixa de KPIs Consolidados (4 colunas) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">Receita de Serviços Auditada</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                    {formatarMoeda(totalServicos)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 font-mono tabular-nums">
                    <span>{docsServicos.length} NFS-e</span>
                    <span aria-hidden="true">·</span>
                    <span>ISS destaque: {formatarMoeda(resumoRegimes.totalISS)}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">Sujeitos ao Fator R (Anexo III / V)</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                    {formatarMoeda(resumoRegimes.valorFatorR)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-2">
                    <span className="font-mono tabular-nums">{resumoRegimes.countFatorR} nota(s)</span>
                    <span aria-hidden="true">·</span>
                    <span className={fatorR.atingeFatorR ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      Hoje: Anexo {fatorR.atingeFatorR ? 'III' : 'V'}
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">Anexo III Direto / Anexo IV</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                    {formatarMoeda(resumoRegimes.valorAnexoIIIDireto + resumoRegimes.valorAnexoIV)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 font-mono tabular-nums">
                    <span>Anexo III: {resumoRegimes.countAnexoIIIDireto}</span>
                    <span aria-hidden="true">·</span>
                    <span>Anexo IV: {resumoRegimes.countAnexoIV}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">Diferença Anexo III vs Anexo V</div>
                  <div className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-1">
                    {formatarMoeda(resumoRegimes.economiaMensalFatorR)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 font-mono tabular-nums">
                    <span>III: {formatarMoeda(resumoRegimes.dasFatorRNoIII)}</span>
                    <span aria-hidden="true">·</span>
                    <span>V: {formatarMoeda(resumoRegimes.dasFatorRNoV)}</span>
                  </div>
                </div>
              </div>

              {/* Bloco Interativo: Verificação do Fator R (Anexo III vs Anexo V) + Raio-X do Layout XML */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Simulador de Fator R */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Teste de Enquadramento pelo Fator R (Folha 12m ÷ RBT12)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Para atividades como CNAE 7500-1/00 (Atividades veterinárias), o Fator R define se o DAS vai pelo Anexo III ou Anexo V.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setFs12Input(Math.ceil(rbt12Num * 0.285).toString())}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                          fatorR.atingeFatorR
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Simular ≥ 28% (Anexo III)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFs12Input(Math.floor(rbt12Num * 0.15).toString())}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                          !fatorR.atingeFatorR
                            ? 'bg-amber-700 text-white border-amber-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Simular &lt; 28% (Anexo V)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 flex items-center justify-between">
                        <span>Receita Bruta 12 Meses (RBT12)</span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatarMoeda(rbt12Num)}
                        </span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={5000}
                        value={rbt12Input}
                        onChange={e => setRbt12Input(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-semibold text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 flex items-center justify-between">
                        <span>Folha + Pró-labore 12 Meses (FS12)</span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatarMoeda(fs12Num)}
                        </span>
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={fs12Input}
                        onChange={e => setFs12Input(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-semibold text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  {/* Resultado Comparativo Claro */}
                  <div
                    className={`rounded-lg p-3.5 border text-xs space-y-2 ${
                      fatorR.atingeFatorR
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold">
                        {fatorR.atingeFatorR ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                        )}
                        <span>
                          Fator R apurado:{' '}
                          <span className="font-mono tabular-nums font-bold">
                            {fatorR.fatorRPercent.toFixed(2)}%
                          </span>{' '}
                          — Enquadramento ativo:{' '}
                          <strong>Anexo {fatorR.atingeFatorR ? 'III' : 'V'}</strong>
                        </span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums">
                        Alíq. Efetiva III: {formatarPorcentagem(aliqAnexoIII.aliquotaEfetiva)} · V:{' '}
                        {formatarPorcentagem(aliqAnexoV.aliquotaEfetiva)}
                      </span>
                    </div>

                    {fatorR.atingeFatorR ? (
                      <p className="text-[11px] text-emerald-900 leading-relaxed">
                        Com folha/pró-labore ≥ 28%, os {formatarMoeda(resumoRegimes.valorFatorR)} de serviços sujeitos ao Fator R são tributados no <strong>Anexo III</strong> (DAS estimado de{' '}
                        <strong className="font-mono tabular-nums">{formatarMoeda(resumoRegimes.dasFatorRNoIII)}</strong>), gerando uma economia mensal de{' '}
                        <strong className="font-mono tabular-nums">{formatarMoeda(resumoRegimes.economiaMensalFatorR)}</strong> frente ao Anexo V ({formatarMoeda(resumoRegimes.dasFatorRNoV)}).
                      </p>
                    ) : (
                      <p className="text-[11px] text-amber-950 leading-relaxed">
                        Como o Fator R está abaixo de 28%, os serviços tributam no <strong>Anexo V</strong> (DAS estimado de{' '}
                        <strong className="font-mono tabular-nums">{formatarMoeda(resumoRegimes.dasFatorRNoV)}</strong>). Faltam{' '}
                        <strong className="font-mono tabular-nums">{formatarMoeda(fatorR.diferencaParaAtingir28)}</strong> de folha/pró-labore em 12 meses ({formatarMoeda(fatorR.diferencaParaAtingir28 / 12)}/mês) para migrar ao Anexo III e economizar{' '}
                        <strong className="font-mono tabular-nums">{formatarMoeda(resumoRegimes.economiaMensalFatorR)}/mês</strong>.
                      </p>
                    )}
                  </div>
                </div>

                {/* Raio-X das Tags do Layout XML Lido */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-3">
                  <div className="pb-3 border-b border-slate-100">
                    <h2 className="text-sm font-bold text-slate-900">
                      Raio-X do Layout XML Detectado
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                      <span>{amostraLayout?.det?.verAplic || 'NFS-e Nacional / ABRASF'}</span>
                      <span aria-hidden="true">·</span>
                      <span>NFS-e nº {amostraLayout?.doc.nNF}</span>
                      <span aria-hidden="true">·</span>
                      <span>{amostraLayout?.doc.emitente.xFant || amostraLayout?.doc.emitente.xNome}</span>
                    </div>
                  </div>

                  {amostraLayout && (
                    <dl className="divide-y divide-slate-100 text-xs">
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;cTribNac&gt; / LC 116</dt>
                        <dd className="font-mono font-semibold text-slate-900 text-right tabular-nums">
                          {amostraLayout.det?.cTribNac || '—'} · Item {amostraLayout.auditoria.codigoLC116}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;xTribNac&gt;</dt>
                        <dd className="font-medium text-slate-900 text-right truncate">
                          {amostraLayout.det?.xTribNac || amostraLayout.auditoria.xTribNac}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;cNBS&gt;</dt>
                        <dd className="font-mono text-slate-700 text-right tabular-nums">
                          {amostraLayout.det?.cNBS || 'Não informado'}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">CNAE Correlato</dt>
                        <dd className="font-semibold text-slate-900 text-right">
                          <span className="font-mono">{amostraLayout.auditoria.cnaePrincipal}</span> · {amostraLayout.auditoria.cnaeDescricao}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;opSimpNac&gt; / &lt;pTotTribSN&gt;</dt>
                        <dd className="font-mono text-slate-800 text-right tabular-nums">
                          {amostraLayout.det?.opSimpNac === '3' ? 'Optante ME/EPP (3)' : amostraLayout.det?.opSimpNac || '—'}
                          {amostraLayout.det?.pTotTribSN ? ` · ${amostraLayout.det.pTotTribSN.toFixed(2)}%` : ''}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;locPrest&gt;&lt;cLocPrestacao&gt;</dt>
                        <dd className="font-mono text-slate-900 font-semibold text-right tabular-nums">
                          {(() => {
                            const cod = normalizarCodigoIBGE(amostraLayout.det?.cLocPrestacao);
                            if (!cod) return 'Não informado no XML';
                            const ibge = municipiosIBGE[cod] || getMunicipioIBGESync(cod);
                            return ibge.validadoIBGE ? `${cod} · ${ibge.nomeUF}` : `${cod} · Consultando IBGE`;
                          })()}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[11px] text-slate-500 shrink-0">&lt;tpRetISSQN&gt; / &lt;pAliqAplic&gt;</dt>
                        <dd className="font-mono text-slate-800 text-right tabular-nums">
                          {amostraLayout.det?.issRetido ? 'ISS Retido' : 'Sem Retenção (1)'} ·{' '}
                          {((amostraLayout.det?.aliquotaISS || 0) * 100).toFixed(2)}%
                        </dd>
                      </div>
                    </dl>
                  )}

                  <div className="text-[11px] text-slate-500 pt-1">
                    Critério de auditoria: <strong className="text-slate-800">Tag oficial do tipo de serviço e local da prestação (&lt;cLocPrestacao&gt;) no XML SPED</strong>.
                  </div>
                </div>
              </div>

              {/* Relação de Notas por Município onde o Serviço foi Prestado (<cLocPrestacao> · Base Pública IBGE) */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#09273E] shrink-0" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Município da Prestação do Serviço — Relação por Nota Fiscal (Base Pública IBGE)
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Identificação exclusiva pelo campo SPED{' '}
                      <code className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                        /n:NFSe/n:infNFSe/n:DPS/n:infDPS/n:serv/n:locPrest/n:cLocPrestacao
                      </code>{' '}
                      (não considera município do prestador nem do tomador), comparado com a tabela oficial de municípios do IBGE.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-md">
                      {loadingIBGE ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-600" />
                          <span>Consultando base pública IBGE...</span>
                        </>
                      ) : (
                        <>
                          <Globe className="w-3.5 h-3.5 text-emerald-700" />
                          <span>
                            {relacaoPorMunicipio.filter(m => m.codigoIBGE).length} município(s) · Consulta IBGE ativa
                          </span>
                        </>
                      )}
                    </span>

                    {municipioFilter !== 'todos' && (
                      <button
                        type="button"
                        onClick={() => setMunicipioFilter('todos')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-md transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Limpar filtro de município</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="py-3 px-4 font-semibold">Município da Prestação (IBGE)</th>
                        <th className="py-3 px-4 font-semibold">Código &lt;cLocPrestacao&gt; &amp; Validação IBGE</th>
                        <th className="py-3 px-4 font-semibold">Relação das NFS-e Prestadas no Município</th>
                        <th className="py-3 px-4 font-semibold text-right">Qtd.</th>
                        <th className="py-3 px-4 font-semibold text-right">Total Serviços / ISS</th>
                        <th className="py-3 px-4 font-semibold text-center">Filtrar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {relacaoPorMunicipio.map(grupo => {
                        const isSelected = municipioFilter === grupo.chave;
                        return (
                          <tr
                            key={grupo.chave}
                            className={`transition-colors ${
                              isSelected ? 'bg-slate-100/80' : 'hover:bg-slate-50/70'
                            }`}
                          >
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>
                                  {grupo.ibge.validadoIBGE
                                    ? grupo.ibge.nomeUF
                                    : grupo.xLocPrestacaoXML || 'Código não identificado'}
                                </span>
                              </div>
                              {grupo.difereDoPrestador && (
                                <div className="text-[11px] text-amber-800 font-medium mt-0.5">
                                  Prestação fora do município do prestador
                                </div>
                              )}
                              {grupo.xLocPrestacaoXML && (
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Tag &lt;xLocPrestacao&gt; XML: {grupo.xLocPrestacaoXML}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top font-mono">
                              <div className="font-bold text-slate-900 tabular-nums">
                                {grupo.codigoIBGE || 'Ausente no XML'}
                              </div>
                              <div className="mt-1 font-sans">
                                {grupo.statusComparacao === 'conferido' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                                    <span>Conferido (IBGE = XML)</span>
                                  </span>
                                )}
                                {grupo.statusComparacao === 'sem_xloc' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                                    <span>
                                      Validado na base IBGE ({grupo.ibge.fonte === 'ibge_tabela_local' ? 'Tabela IBGE' : 'API IBGE'})
                                    </span>
                                  </span>
                                )}
                                {grupo.statusComparacao === 'divergente' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                                    <AlertTriangle className="w-3 h-3 shrink-0" />
                                    <span>IBGE ({grupo.ibge.nome}) difere de &lt;xLocPrestacao&gt;</span>
                                  </span>
                                )}
                                {grupo.statusComparacao === 'nao_encontrado' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                    <AlertTriangle className="w-3 h-3 shrink-0 text-amber-600" />
                                    <span>
                                      {grupo.codigoIBGE
                                        ? 'Código não localizado na API IBGE'
                                        : 'Tag <cLocPrestacao> ausente neste layout'}
                                    </span>
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 align-top max-w-md">
                              <div className="flex flex-wrap gap-1.5">
                                {grupo.notas.map(nota => (
                                  <button
                                    key={nota.docId}
                                    type="button"
                                    onClick={() => {
                                      setMunicipioFilter('todos');
                                      setExpandedDocId(nota.docId);
                                    }}
                                    title={`Tomador: ${nota.tomador} | Competência: ${nota.dCompet} | Valor: ${formatarMoeda(nota.valor)} — Clique para auditar esta nota`}
                                    className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-mono bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-800 transition-colors cursor-pointer"
                                  >
                                    <span className="font-bold">NFS-e {nota.nNF}</span>
                                    <span className="text-slate-400">·</span>
                                    <span className="tabular-nums text-slate-600">{formatarMoeda(nota.valor)}</span>
                                  </button>
                                ))}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 align-top text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                              {grupo.quantidade}
                            </td>

                            <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums whitespace-nowrap">
                              <div className="font-bold text-slate-900">{formatarMoeda(grupo.totalServicos)}</div>
                              <div className="text-[11px] text-slate-500">ISS: {formatarMoeda(grupo.totalISS)}</div>
                            </td>

                            <td className="py-3.5 px-4 align-top text-center">
                              <button
                                type="button"
                                onClick={() => setMunicipioFilter(isSelected ? 'todos' : grupo.chave)}
                                className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#09273E] text-white border-[#09273E]'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {isSelected ? 'Filtrando' : 'Filtrar notas'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Barra de Busca e Filtros das Notas */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Buscar por número da NFS-e, município IBGE (cLocPrestacao), cTribNac (050101), CNAE, tomador ou discriminação..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setRegimeFilter('todos')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        regimeFilter === 'todos' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Todas ({servicosAuditados.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegimeFilter('III_FATOR_R')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        regimeFilter === 'III_FATOR_R' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Fator R · III / V ({resumoRegimes.countFatorR})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegimeFilter('III_DIRETO')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        regimeFilter === 'III_DIRETO' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Anexo III Direto ({resumoRegimes.countAnexoIIIDireto})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegimeFilter('IV_DIRETO')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        regimeFilter === 'IV_DIRETO' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Anexo IV ({resumoRegimes.countAnexoIV})
                    </button>
                    {resumoRegimes.countAlertas > 0 && (
                      <button
                        type="button"
                        onClick={() => setRegimeFilter('alertas')}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          regimeFilter === 'alertas' ? 'bg-white text-amber-800 shadow-2xs' : 'text-amber-700 hover:text-amber-900'
                        }`}
                      >
                        Alertas ({resumoRegimes.countAlertas})
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabela Analítica de Auditoria das NFS-e */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="py-3 px-4 font-semibold">NFS-e / Prestador &amp; Tomador</th>
                        <th className="py-3 px-4 font-semibold">Tipo de Serviço no XML</th>
                        <th className="py-3 px-4 font-semibold">CNAE Auditado</th>
                        <th className="py-3 px-4 font-semibold">Anexo Simples Nacional</th>
                        <th className="py-3 px-4 font-semibold text-right">ISS / Carga XML</th>
                        <th className="py-3 px-4 font-semibold text-right">Valor Serviço</th>
                        <th className="py-3 px-4 font-semibold text-center">Parecer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredServicos.map(({ doc, det, auditoria, valor }) => {
                        const isExpanded = expandedDocId === doc.id;
                        const anexoAtual = auditoria.sujeitoFatorR
                          ? fatorR.atingeFatorR
                            ? 'III'
                            : 'V'
                          : auditoria.anexoComFatorR;

                        const aliqAtiva =
                          anexoAtual === 'III'
                            ? aliqAnexoIII.aliquotaEfetiva
                            : anexoAtual === 'IV'
                            ? aliqAnexoIV.aliquotaEfetiva
                            : aliqAnexoV.aliquotaEfetiva;

                        return (
                          <React.Fragment key={doc.id}>
                            <tr className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3.5 px-4 max-w-xs">
                                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                  <span className="font-mono tabular-nums">NFS-e nº {doc.nNF}</span>
                                  <span className="text-slate-400" aria-hidden="true">·</span>
                                  <span className="text-[11px] font-normal text-slate-500 font-mono tabular-nums">
                                    {det?.dCompet || doc.dEmiFormatted.substring(0, 10)}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-600 truncate mt-0.5" title={doc.emitente.xNome}>
                                  {doc.emitente.xFant ? `${doc.emitente.xFant} (${doc.emitente.xNome})` : doc.emitente.xNome}
                                </div>
                                <div className="text-[11px] text-slate-400 truncate" title={doc.destinatario.xNome}>
                                  Tomador: {doc.destinatario.xNome}
                                </div>
                                <div className="text-[11px] text-[#09273E] font-medium flex items-center gap-1 mt-1">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span className="truncate">
                                    {(() => {
                                      const cod = normalizarCodigoIBGE(det?.cLocPrestacao);
                                      if (!cod) return 'Prestação: cLocPrestacao não informado';
                                      const ibge = municipiosIBGE[cod] || getMunicipioIBGESync(cod);
                                      return `Prestação: ${ibge.validadoIBGE ? ibge.nomeUF : det?.xLocPrestacao || cod} (IBGE ${cod})`;
                                    })()}
                                  </span>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 max-w-xs">
                                <div className="font-semibold text-slate-900">
                                  {det?.xTribNac || auditoria.xTribNac}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                                  cTribNac {det?.cTribNac || '—'} · LC 116 {auditoria.codigoLC116}
                                  {det?.cNBS ? ` · NBS ${det.cNBS}` : ''}
                                </div>
                                <div
                                  className="text-[11px] text-slate-500 truncate mt-0.5"
                                  title={det?.discriminacao}
                                >
                                  {det?.discriminacao}
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-mono font-bold text-slate-900 tabular-nums">
                                  {auditoria.cnaePrincipal}
                                </div>
                                <div className="text-[11px] text-slate-600">
                                  {auditoria.cnaeDescricao}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {auditoria.cnaeCodigoNumerico ? `Cód. ${auditoria.cnaeCodigoNumerico}` : 'Regra Geral'}
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-slate-900">
                                  {auditoria.sujeitoFatorR ? (
                                    <span className={fatorR.atingeFatorR ? 'text-emerald-800' : 'text-amber-800'}>
                                      Anexo {anexoAtual}{' '}
                                      <span className="font-normal text-slate-500">
                                        ({fatorR.atingeFatorR ? 'Fator R ≥ 28%' : 'Fator R < 28%'})
                                      </span>
                                    </span>
                                  ) : auditoria.regime === 'IV_DIRETO' ? (
                                    <span className="text-amber-900">Anexo IV (CPP fora do DAS)</span>
                                  ) : (
                                    <span className="text-emerald-800">Anexo III (Direto)</span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {auditoria.sujeitoFatorR
                                    ? 'Regra: Anexo III c/ Fator R ou Anexo V'
                                    : auditoria.regime === 'IV_DIRETO'
                                    ? 'Alíquota inicial 4,5% + INSS 20%'
                                    : 'Independe do Fator R (desde 6,0%)'}
                                </div>
                                {auditoria.alertas.length > 0 && (
                                  <div className="flex items-center gap-1 text-[11px] text-amber-700 font-medium mt-1">
                                    <AlertTriangle className="w-3 h-3 shrink-0" />
                                    <span>{auditoria.alertas.length} ponto(s) de atenção</span>
                                  </div>
                                )}
                              </td>

                              <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                                <div className="text-slate-900 font-semibold">
                                  ISS {((det?.aliquotaISS || 0) * 100).toFixed(2)}% ({formatarMoeda(det?.vISS || 0)})
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {det?.issRetido ? 'Retido pelo Tomador' : 'Recolhido no DAS'}
                                </div>
                                {det?.pTotTribSN ? (
                                  <div className="text-[10px] text-slate-500">
                                    XML SN: {det.pTotTribSN.toFixed(2)}%
                                  </div>
                                ) : null}
                              </td>

                              <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                                <div className="font-bold text-slate-900">{formatarMoeda(valor)}</div>
                                <div className="text-[11px] text-slate-500">
                                  DAS est.: {formatarMoeda(valor * aliqAtiva)}
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                                >
                                  <span>{isExpanded ? 'Ocultar' : 'Auditar'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </td>
                            </tr>

                            {/* Painel Expansível: Parecer Técnico Completo da Nota */}
                            {isExpanded && (
                              <tr className="bg-slate-50/70">
                                <td colSpan={7} className="p-5">
                                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                                    <div className="lg:col-span-7 space-y-3">
                                      <div>
                                        <div className="font-bold text-slate-900 mb-1">
                                          Parecer de Enquadramento Tributário — NFS-e nº {doc.nNF}
                                        </div>
                                        <p className="text-slate-700 leading-relaxed">
                                          {auditoria.diagnostico}
                                        </p>
                                      </div>

                                      <div className="pt-2 border-t border-slate-200 space-y-1">
                                        <div className="font-semibold text-slate-800">Base Legal</div>
                                        <div className="text-slate-600">{auditoria.baseLegal}</div>
                                      </div>

                                      <div className="pt-2 border-t border-slate-200 space-y-1">
                                        <div className="font-semibold text-slate-800">
                                          Orientação para Declaração no PGDAS-D
                                        </div>
                                        <div className="text-slate-700">{auditoria.orientacaoPgdas}</div>
                                      </div>

                                      {auditoria.alertas.length > 0 && (
                                        <div className="pt-2 border-t border-slate-200 space-y-1.5">
                                          <div className="font-semibold text-amber-900 flex items-center gap-1.5">
                                            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                                            <span>Pontos de Atenção da Auditoria</span>
                                          </div>
                                          <ul className="space-y-1.5 text-amber-900">
                                            {auditoria.alertas.map((alerta, i) => (
                                              <li key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 leading-relaxed">
                                                {alerta}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>

                                    <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                                      <div className="font-bold text-slate-900 pb-2 border-b border-slate-100">
                                        Dados Extraídos do XML ({doc.fileName})
                                      </div>
                                      <dl className="space-y-1.5 font-mono text-[11px]">
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">Chave / Id:</dt>
                                          <dd className="text-slate-800 truncate max-w-[220px]" title={doc.chNFe}>
                                            {doc.chNFe}
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">Local Prestação (cLocPrestacao):</dt>
                                          <dd className="text-slate-900 font-semibold text-right">
                                            {(() => {
                                              const cod = normalizarCodigoIBGE(det?.cLocPrestacao);
                                              if (!cod) return det?.xLocPrestacao || 'Não informado no XML';
                                              const ibge = municipiosIBGE[cod] || getMunicipioIBGESync(cod);
                                              return ibge.validadoIBGE ? `${cod} · ${ibge.nomeUF}` : `${cod}${det?.xLocPrestacao ? ` (${det.xLocPrestacao})` : ''}`;
                                            })()}
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">Município Prestador (emit):</dt>
                                          <dd className="text-slate-700 text-right">
                                            {doc.emitente.xMun || '—'} ({doc.emitente.UF || '—'})
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">cTribNac / xTribNac:</dt>
                                          <dd className="text-slate-800 text-right">
                                            {det?.cTribNac || '—'} · {det?.xTribNac || '—'}
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">cNBS / xNBS:</dt>
                                          <dd className="text-slate-800 text-right truncate max-w-[220px]" title={det?.xNBS}>
                                            {det?.cNBS || '—'} {det?.xNBS ? `· ${det.xNBS}` : ''}
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">CNAE Sugerido:</dt>
                                          <dd className="text-slate-900 font-bold">
                                            {auditoria.cnaeCodigoNumerico} [{auditoria.cnaePrincipal}]
                                          </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                          <dt className="text-slate-500">Simulação Anexo III:</dt>
                                          <dd className="text-emerald-700 font-bold tabular-nums">
                                            {formatarPorcentagem(aliqAnexoIII.aliquotaEfetiva)} → {formatarMoeda(valor * aliqAnexoIII.aliquotaEfetiva)}
                                          </dd>
                                        </div>
                                        {auditoria.sujeitoFatorR && (
                                          <div className="flex justify-between gap-2">
                                            <dt className="text-slate-500">Simulação Anexo V:</dt>
                                            <dd className="text-amber-800 font-bold tabular-nums">
                                              {formatarPorcentagem(aliqAnexoV.aliquotaEfetiva)} → {formatarMoeda(valor * aliqAnexoV.aliquotaEfetiva)}
                                            </dd>
                                          </div>
                                        )}
                                      </dl>
                                      <div className="pt-2 border-t border-slate-100">
                                        <div className="text-[10px] font-semibold text-slate-500 mb-1">
                                          Discriminação integral (&lt;xDescServ&gt;):
                                        </div>
                                        <p className="text-[11px] text-slate-700 leading-relaxed break-words">
                                          {det?.discriminacao}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredServicos.length === 0 && (
                  <div className="py-10 text-center text-xs text-slate-500">
                    Nenhuma NFS-e encontrada com os filtros aplicados.
                  </div>
                )}
              </div>

              {/* Rodapé de Ação para o Simulador Completo */}
              <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-bold flex items-center gap-2">
                    <Scale className="w-4 h-4 text-emerald-400" />
                    <span>Pronto para fechar a apuração multi-anexo do PGDAS-D</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Os valores auditados por regime (Fator R, Anexo III Direto, Anexo IV e retenção de ISS) já estão sincronizados com o simulador do Simples Nacional e o Relatório do Contador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGoToSimples}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Abrir Apuração do Simples</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </>
      )}

      {/* SUB-VISÃO 2: CONSULTA RÁPIDA CNAE / LC 116 / cTribNac → ANEXO SIMPLES NACIONAL */}
      {subView === 'consulta_cnae' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-600" />
                <span>Matriz de Enquadramento: LC 116 / cTribNac / CNAE → Anexo do Simples Nacional</span>
              </h2>
              <p className="text-xs text-slate-500">
                Consulte qualquer atividade de serviço (ex: 7500100, 7500-1/00, 05.01, veterinária, software, advocacia, contabilidade, obras).
              </p>
            </div>
            <div className="relative sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Pesquisar CNAE, LC 116, cTribNac ou serviço..."
                value={cnaeSearch}
                onChange={e => setCnaeSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">LC 116 / cTribNac</th>
                  <th className="py-3 px-4 font-semibold">CNAE Correlato</th>
                  <th className="py-3 px-4 font-semibold">Descrição do Serviço</th>
                  <th className="py-3 px-4 font-semibold">Enquadramento Simples</th>
                  <th className="py-3 px-4 font-semibold">Base Legal &amp; Observação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRegras.map(regra => (
                  <tr key={regra.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono whitespace-nowrap">
                      <div className="font-bold text-slate-900">Item {regra.codigoLC116}</div>
                      <div className="text-[11px] text-slate-500">
                        cTribNac: {regra.prefixosCTribNac.slice(0, 2).join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">
                      <div className="font-bold text-slate-900">{regra.cnaePrincipal}</div>
                      <div className="text-[11px] text-slate-500">{regra.cnaeCodigoNumerico}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900">{regra.cnaeDescricao}</div>
                      <div className="text-[11px] text-slate-500">{regra.descricaoLC116}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {regra.sujeitoFatorR ? (
                        <div>
                          <div className="font-semibold text-amber-800">
                            Anexo III (Fator R ≥ 28%) ou Anexo V
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Alíq. inicial: 6,0% (III) ou 15,5% (V)
                          </div>
                        </div>
                      ) : regra.regime === 'IV_DIRETO' ? (
                        <div>
                          <div className="font-semibold text-rose-800">Anexo IV (CPP fora do DAS)</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Alíq. inicial: 4,5% + INSS 20%
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="font-semibold text-emerald-800">Anexo III Direto</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Alíq. inicial: 6,0% (sem Fator R)
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="text-[11px] font-medium text-slate-800">{regra.baseLegal}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {regra.observacaoTecnica}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
