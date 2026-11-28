/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calculator, 
  HelpCircle, 
  CheckCircle2, 
  TrendingUp, 
  FileText,
  DollarSign,
  Briefcase,
  ShoppingBag,
  Percent,
  Layers,
  ArrowRight,
  Sparkles,
  Info,
  ShieldCheck
} from 'lucide-react';
import { NFeDocument, AnexoSimples, SimplesNacionalConfig } from '../types/fiscal';
import { 
  apurarSimplesNacionalCompleto, 
  formatarMoeda, 
  formatarPorcentagem, 
  calcularAliquotaEfetiva, 
  calcularFatorR, 
  TABELA_ANEXO_I,
  TABELA_ANEXO_III,
  TABELA_ANEXO_IV,
  TABELA_ANEXO_V
} from '../utils/simplesNacional';
import { parseBrazilianNumber } from '../utils/xmlParser';

interface SimplesNacionalSimulatorProps {
  documentos: NFeDocument[];
  onGoToReport: () => void;
}

export const SimplesNacionalSimulator: React.FC<SimplesNacionalSimulatorProps> = ({
  documentos,
  onGoToReport,
}) => {
  // Separar automaticamente documentos de produto e serviço do lote
  const docsProdutos = useMemo(() => documentos.filter(d => d.tipoDocumento !== 'servico'), [documentos]);
  const docsServicos = useMemo(() => documentos.filter(d => d.tipoDocumento === 'servico'), [documentos]);

  const faturamentoProdutosLote = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + d.totais.vNF, 0),
    [docsProdutos]
  );

  const faturamentoMonofasicoLote = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + d.totais.totalMonofasico, 0),
    [docsProdutos]
  );

  const faturamentoSTLote = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + (d.totais.totalIcmsST || 0), 0),
    [docsProdutos]
  );

  const valorIcmsSTRetidoLote = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + (d.totais.totalValorIcmsSTRetido || 0), 0),
    [docsProdutos]
  );

  const faturamentoServicosLote = useMemo(() => 
    docsServicos.reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos || d.totais.vNF), 0),
    [docsServicos]
  );

  const faturamentoIssRetidoLote = useMemo(() => 
    docsServicos.filter(d => d.servicoDetalhes?.issRetido).reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos || d.totais.vNF), 0),
    [docsServicos]
  );

  // Estados com campos digitáveis (inicia zerado até o usuário importar XMLs ou digitar)
  const [rbt12Input, setRbt12Input] = useState<string>('0');
  const [fs12Input, setFs12Input] = useState<string>('0');
  
  // Faturamentos do Mês Atual
  const [receitaComercioNormal, setReceitaComercioNormal] = useState<number>(0);
  const [receitaComercioMonofasico, setReceitaComercioMonofasico] = useState<number>(0);
  const [receitaComercioST, setReceitaComercioST] = useState<number>(0);
  const [temSubstituicaoTributaria, setTemSubstituicaoTributaria] = useState<boolean>(false);
  
  const [receitaIndustria, setReceitaIndustria] = useState<number>(0);
  const [temIndustria, setTemIndustria] = useState<boolean>(false);

  const [receitaServico, setReceitaServico] = useState<number>(0);
  const [tipoServicoAnexo, setTipoServicoAnexo] = useState<'fator_r' | 'anexo_iii' | 'anexo_iv'>('fator_r');
  const [receitaServicoIssRetido, setReceitaServicoIssRetido] = useState<number>(0);
  const [temIssRetido, setTemIssRetido] = useState<boolean>(false);

  // Classificação automática das NFS-e auditadas por regime (Fator R, Anexo III Direto, Anexo IV)
  const servicosAuditadosResumo = useMemo(() => {
    let valorFatorR = 0;
    let valorIIIDireto = 0;
    let valorIV = 0;
    const cnaes = new Set<string>();
    docsServicos.forEach(d => {
      const val = d.servicoDetalhes?.vServicos || d.totais.vNF;
      const aud = d.servicoDetalhes?.auditoriaSimples;
      if (aud?.cnaePrincipal) {
        cnaes.add(`${aud.cnaePrincipal} (${aud.cnaeDescricao})`);
      }
      if (aud?.regime === 'IV_DIRETO' || (!aud && d.servicoDetalhes?.anexoSugerido === 'IV')) {
        valorIV += val;
      } else if (aud?.regime === 'III_DIRETO') {
        valorIIIDireto += val;
      } else {
        valorFatorR += val;
      }
    });
    return {
      valorFatorR,
      valorIIIDireto,
      valorIV,
      cnaes: Array.from(cnaes),
    };
  }, [docsServicos]);

  // Inicializa com dados dos XMLs se houver
  useEffect(() => {
    if (documentos.length > 0) {
      const monofasico = faturamentoMonofasicoLote;
      const st = faturamentoSTLote;
      const normal = Math.max(0, faturamentoProdutosLote - monofasico - st);
      setReceitaComercioNormal(normal);
      setReceitaComercioMonofasico(monofasico);
      setReceitaComercioST(st);
      if (st > 0) setTemSubstituicaoTributaria(true);
      setReceitaServico(faturamentoServicosLote);
      setReceitaServicoIssRetido(faturamentoIssRetidoLote);
      if (faturamentoIssRetidoLote > 0) setTemIssRetido(true);

      // Define automaticamente o enquadramento com base na auditoria das NFS-e
      if (faturamentoServicosLote > 0) {
        if (servicosAuditadosResumo.valorFatorR >= servicosAuditadosResumo.valorIIIDireto && servicosAuditadosResumo.valorFatorR >= servicosAuditadosResumo.valorIV) {
          setTipoServicoAnexo('fator_r');
        } else if (servicosAuditadosResumo.valorIV > servicosAuditadosResumo.valorIIIDireto) {
          setTipoServicoAnexo('anexo_iv');
        } else {
          setTipoServicoAnexo('anexo_iii');
        }
      }

      const totalLote = faturamentoProdutosLote + faturamentoServicosLote;
      if (totalLote > 0) {
        const rbtEstimado = Math.max(180000, totalLote * 12);
        setRbt12Input(rbtEstimado.toFixed(2));
        setFs12Input((rbtEstimado * 0.30).toFixed(2));
      }
    } else {
      setReceitaComercioNormal(0);
      setReceitaComercioMonofasico(0);
      setReceitaComercioST(0);
      setTemSubstituicaoTributaria(false);
      setReceitaIndustria(0);
      setTemIndustria(false);
      setReceitaServico(0);
      setReceitaServicoIssRetido(0);
      setTemIssRetido(false);
      setRbt12Input('0');
      setFs12Input('0');
    }
  }, [documentos, faturamentoProdutosLote, faturamentoMonofasicoLote, faturamentoSTLote, faturamentoServicosLote, faturamentoIssRetidoLote, servicosAuditadosResumo]);

  // Conversões numéricas seguras
  const rbt12Num = Math.max(0, parseBrazilianNumber(rbt12Input));
  const fs12Num = Math.max(0, parseBrazilianNumber(fs12Input));

  // Configuração para o motor oficial de cálculo
  const configApuração: SimplesNacionalConfig = useMemo(() => {
    let servIII = 0;
    let servIV = 0;
    let servV = 0;

    if (tipoServicoAnexo === 'anexo_iv') {
      servIV = receitaServico;
    } else if (tipoServicoAnexo === 'anexo_iii') {
      servIII = receitaServico;
    } else {
      // Sujeito ao Fator R (vai para o motor decidir III vs V)
      servV = receitaServico;
    }

    return {
      rbt12: rbt12Num,
      fs12: fs12Num,
      receitaComercioNormal,
      receitaComercioMonofasico,
      receitaComercioST: temSubstituicaoTributaria ? receitaComercioST : 0,
      receitaIndustria: temIndustria ? receitaIndustria : 0,
      receitaServicoAnexoIII: servIII,
      receitaServicoAnexoIV: servIV,
      receitaServicoAnexoV: servV,
      receitaServicoIssRetido: temIssRetido ? receitaServicoIssRetido : 0,
      sujeitoFatorR: tipoServicoAnexo === 'fator_r',
    };
  }, [
    rbt12Num, 
    fs12Num, 
    receitaComercioNormal, 
    receitaComercioMonofasico, 
    receitaComercioST, 
    temSubstituicaoTributaria, 
    receitaIndustria, 
    temIndustria, 
    receitaServico, 
    tipoServicoAnexo, 
    receitaServicoIssRetido, 
    temIssRetido
  ]);

  // Apuração Oficial Completa
  const apuracao = useMemo(() => {
    return apurarSimplesNacionalCompleto(configApuração);
  }, [configApuração]);

  const fatorR = apuracao.fatorR;

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Módulo */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 mb-1">
              <Calculator className="w-4 h-4" />
              <span>APURAÇÃO INTEGRAL DO SIMPLES NACIONAL (PGDAS-D VIGENTE)</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Apuração Multi-Anexo: Produtos (Comércio/Indústria) + Serviços
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Cálculo completo como funciona hoje no Simples Nacional: digite a Receita dos últimos 12 meses (RBT12), 
              avalie o Fator R com a Folha de Salários, segrege PIS/COFINS monofásicos, ICMS-ST e retenção de ISS.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onGoToReport}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-2xs transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>Gerar Relatório para o Contador</span>
            </button>
          </div>
        </div>
      </div>

      {/* Seção 1: Entradas da Receita Bruta (RBT12) e Folha de Salários (FS12 / Fator R) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <DollarSign className="w-4 h-4 text-slate-500" />
          <span>1. Receita Bruta Acumulada em 12 Meses (RBT12) & Fator R (Folha de Salários)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Campo Digitação Livre: RBT12 */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-800 flex items-center justify-between">
              <span>Receita dos Últimos 12 Meses (RBT12)</span>
              <span className="text-[11px] font-mono text-indigo-700 font-bold">{formatarMoeda(rbt12Num)}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">R$</span>
              <input
                type="number"
                min={0}
                step={1000}
                placeholder="Ex: 360000"
                value={rbt12Input}
                onChange={e => setRbt12Input(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white"
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              Base da alíquota efetiva progressiva nos Anexos I a V (LC 123/2006).
            </span>
          </div>

          {/* Campo Digitação Livre: Folha de Salários (FS12) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-800 flex items-center justify-between">
              <span>Folha de Salários 12 Meses (FS12)</span>
              <span className="text-[11px] font-mono text-emerald-700 font-bold">{formatarMoeda(fs12Num)}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">R$</span>
              <input
                type="number"
                min={0}
                step={500}
                placeholder="Ex: 108000"
                value={fs12Input}
                onChange={e => setFs12Input(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 bg-white"
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              Inclui salários, encargos sociais (FGTS) e pró-labore dos sócios.
            </span>
          </div>

          {/* Card do Fator R */}
          <div className={`p-4 rounded-xl border flex flex-col justify-between ${
            fatorR.atingeFatorR 
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950' 
              : 'bg-amber-50/70 border-amber-300 text-amber-950'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>Fator R Apurado</span>
                </span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  fatorR.atingeFatorR ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'
                }`}>
                  {fatorR.fatorRPercent.toFixed(2)}%
                </span>
              </div>
              <div className="text-xs font-semibold mt-1">
                {fatorR.atingeFatorR ? (
                  <span className="text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Fator R &ge; 28%: Enquadrado no ANEXO III (Alíquotas reduzidas a partir de 6%)</span>
                  </span>
                ) : (
                  <span className="text-amber-800 flex items-center gap-1">
                    <Info className="w-4 h-4 text-amber-600" />
                    <span>Fator R &lt; 28%: Sujeito ao ANEXO V (Alíquotas a partir de 15,5%)</span>
                  </span>
                )}
              </div>
            </div>

            {!fatorR.atingeFatorR && fatorR.diferencaParaAtingir28 > 0 && (
              <div className="mt-2 text-[11px] text-amber-900/90 bg-amber-100/60 p-2 rounded">
                Dica Tributária: Faltam <strong>{formatarMoeda(fatorR.diferencaParaAtingir28)}</strong> em folha/pró-labore nos últimos 12 meses para atingir 28% e economizar até <strong>{formatarMoeda(fatorR.economiaEstimadaAnual)}</strong> ao ano no Simples!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Seção 2: Faturamento do Mês Auditado (Produtos + Serviços) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-slate-500" />
              <span>2. Faturamento do Mês de Apuração (Produtos + Serviços)</span>
            </h3>
            <span className="text-xs text-slate-500">
              Preenchido automaticamente a partir dos XMLs importados, com ajuste livre caso deseje.
            </span>
          </div>

          <div className="bg-slate-100 text-slate-900 px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-2">
            <span>FATURAMENTO TOTAL DO MÊS:</span>
            <span className="text-emerald-700 text-sm">{formatarMoeda(apuracao.faturamentoTotalMes)}</span>
          </div>
        </div>

        {/* Grupo A: PRODUTOS & COMÉRCIO (Anexo I) */}
        <div className="space-y-4 p-4 rounded-xl bg-slate-50/70 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-indigo-600" />
              <span>A. Receitas de Comércio (Anexo I)</span>
            </span>
            <span className="text-xs font-mono font-bold text-slate-700">
              Subtotal: {formatarMoeda(apuracao.faturamentoProdutos)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Comércio Normal */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Revenda Tributada Normal (R$)
              </label>
              <input
                type="number"
                min={0}
                value={receitaComercioNormal}
                onChange={e => setReceitaComercioNormal(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white"
              />
              <span className="text-[10px] text-slate-500">Mercadorias sem benefício tributário</span>
            </div>

            {/* Comércio Monofásico PIS/COFINS */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-emerald-800 flex items-center justify-between">
                <span>PIS/COFINS Monofásico (R$)</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">Desonera PIS/COF</span>
              </label>
              <input
                type="number"
                min={0}
                value={receitaComercioMonofasico}
                onChange={e => setReceitaComercioMonofasico(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-emerald-300 rounded-lg bg-emerald-50/40 text-emerald-900"
              />
              <span className="text-[10px] text-emerald-700">Remédios, bebidas frias, autopeças, combustíveis</span>
            </div>

            {/* Substituição Tributária (ICMS-ST) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-amber-800 flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={temSubstituicaoTributaria}
                    onChange={e => setTemSubstituicaoTributaria(e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  <span>Com Substituição Tributária (ICMS-ST)</span>
                </label>
                <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">Desonera ICMS</span>
              </div>
              <input
                type="number"
                min={0}
                disabled={!temSubstituicaoTributaria}
                value={receitaComercioST}
                onChange={e => setReceitaComercioST(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-amber-300 rounded-lg bg-amber-50/40 text-amber-900 disabled:bg-slate-100 disabled:text-slate-400"
              />
              <span className="text-[10px] text-amber-700">ICMS já retido anteriormente (CFOP 5.405 / CSOSN 500)</span>
            </div>
          </div>

          {/* Destaque Legal e Operacional da Substituição Tributária (Goiás e Brasil) */}
          {temSubstituicaoTributaria && receitaComercioST > 0 && (
            <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-xl text-xs text-amber-950 space-y-2">
              <div className="flex items-center justify-between font-bold text-amber-900">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  <span>Substituição Tributária do ICMS (Legislação Estadual & SEFAZ-GO)</span>
                </div>
                <span className="text-[11px] bg-amber-200/80 px-2 py-0.5 rounded font-mono">
                  Alíquota GO: 19% (Lei 22.460/23)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                <div className="bg-white/80 p-2 rounded-lg border border-amber-200">
                  <span className="text-slate-500 block text-[10px]">Base Segregação no Simples:</span>
                  <strong className="text-slate-900 font-mono text-xs">{formatarMoeda(receitaComercioST)}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-amber-200">
                  <span className="text-slate-500 block text-[10px]">ICMS-ST Retido no Lote:</span>
                  <strong className="text-amber-900 font-mono text-xs">{formatarMoeda(valorIcmsSTRetidoLote)}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-amber-200">
                  <span className="text-slate-500 block text-[10px]">Desoneração Direta no DAS:</span>
                  <strong className="text-emerald-700 font-mono text-xs">
                    {formatarMoeda(
                      apuracao.atividades.find(a => a.anexo === 'I')?.abatimentos.icmsSubstituicaoTributaria || 0
                    )}
                  </strong>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-900/90">
                <strong>Fundamentação Tributária:</strong> Conforme o <strong>RCTE-GO (Decreto Estadual nº 4.852/1997, Anexo VIII)</strong> e a <strong>Lei Complementar nº 123/2006, art. 18, § 4º-A, inciso I</strong>, a mercadoria revendida com CFOPs como 5.405 e CSOSN 500 já teve o ICMS retido pelo fabricante/distribuidor. Ao declarar esta receita no PGDAS-D, a parcela de ICMS da alíquota do Simples Nacional é zerada, evitando o recolhimento em duplicidade.
              </p>
            </div>
          )}
        </div>

        {/* Grupo B: SERVIÇOS (NFS-e / Anexo III, IV ou V) */}
        <div className="space-y-4 p-4 rounded-xl bg-slate-50/70 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>B. Receitas de Serviços (NFS-e / Anexos III, IV e V)</span>
            </span>
            <span className="text-xs font-mono font-bold text-slate-700">
              Subtotal: {formatarMoeda(apuracao.faturamentoServicos)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Valor do Serviço */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Valor Total das Notas de Serviço (R$)
              </label>
              <input
                type="number"
                min={0}
                value={receitaServico}
                onChange={e => setReceitaServico(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg bg-white"
              />
              <span className="text-[10px] text-slate-500">Soma de todas as NFS-e emitidas no mês</span>
            </div>

            {/* Enquadramento do Serviço */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Enquadramento da Atividade de Serviço
              </label>
              <select
                value={tipoServicoAnexo}
                onChange={e => setTipoServicoAnexo(e.target.value as any)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
              >
                <option value="fator_r">Serviços Intelectuais / TI (Sujeito ao FATOR R)</option>
                <option value="anexo_iii">Serviços em Geral / Manutenção / Agências (ANEXO III direto)</option>
                <option value="anexo_iv">Construção Civil / Vigilância / Advocacia (ANEXO IV)</option>
              </select>
              <span className="text-[10px] text-slate-500">
                {tipoServicoAnexo === 'fator_r' 
                  ? (fatorR.atingeFatorR ? 'Classificado no Anexo III (Fator R >= 28%)' : 'Classificado no Anexo V (Fator R < 28%)')
                  : tipoServicoAnexo === 'anexo_iv' ? 'Recolhe CPP por fora na GPS/DARF' : 'Alíquota a partir de 6%'}
              </span>
            </div>

            {/* Retenção de ISS na Fonte */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={temIssRetido}
                    onChange={e => setTemIssRetido(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  <span>Com Retenção de ISS na Fonte</span>
                </label>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">Desonera ISS</span>
              </div>
              <input
                type="number"
                min={0}
                max={receitaServico}
                disabled={!temIssRetido}
                value={receitaServicoIssRetido}
                onChange={e => setReceitaServicoIssRetido(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-400"
              />
              <span className="text-[10px] text-slate-500">Parcela onde o tomador reteve e recolheu o ISS</span>
            </div>
          </div>

          {servicosAuditadosResumo.cnaes.length > 0 && (
            <div className="p-3 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-900">Atividade(s) auditada(s) nos XMLs de NFS-e: </span>
                <span>{servicosAuditadosResumo.cnaes.join(' · ')}</span>
              </div>
              <span className="font-mono text-slate-600 shrink-0">
                {servicosAuditadosResumo.valorFatorR > 0 && `Fator R: ${formatarMoeda(servicosAuditadosResumo.valorFatorR)}`}
                {servicosAuditadosResumo.valorIIIDireto > 0 && ` · III Direto: ${formatarMoeda(servicosAuditadosResumo.valorIIIDireto)}`}
                {servicosAuditadosResumo.valorIV > 0 && ` · IV: ${formatarMoeda(servicosAuditadosResumo.valorIV)}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Seção 3: Quadro Comparativo do DAS e Economia Líquida */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Sem Segregação */}
        <div className="bg-white border border-rose-200 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
              DAS Sem Segregações
            </span>
            <span className="text-[11px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-medium">
              Bitributação
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-rose-900 tabular-nums my-2">
            {formatarMoeda(apuracao.dasSemSegregacoes)}
          </div>
          <p className="text-xs text-rose-700/90 leading-relaxed">
            Valor caso a empresa tributasse todas as notas de produto e serviço sem abater monofásicos, ST ou retenção de ISS.
          </p>
        </div>

        {/* Card 2: Com Segregação Correta */}
        <div className="bg-white border border-emerald-300 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              DAS Correto a Recolher
            </span>
            <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
              Valor Oficial
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-800 tabular-nums my-2">
            {formatarMoeda(apuracao.dasTotalDevido)}
          </div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Valor justo e legal apurado no PGDAS-D após todas as desonerações legais de PIS/COFINS, ICMS-ST e ISS retido.
          </p>
        </div>

        {/* Card 3: Economia Tributária */}
        <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Economia Tributária Líquida
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-300 tabular-nums my-2">
            {formatarMoeda(apuracao.economiaTotalPeriodo)}
          </div>
          <div className="space-y-1.5 mt-2 text-xs text-slate-300 border-t border-slate-700/60 pt-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-emerald-400">Desoneração PIS/COFINS:</span>
              <strong className="text-white font-mono">
                {formatarMoeda(apuracao.atividades.find(a => a.anexo === 'I')?.abatimentos.pisCofinsMonofasico || 0)}
              </strong>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-amber-300">Desoneração ICMS-ST (GO/BR):</span>
              <strong className="text-white font-mono">
                {formatarMoeda(apuracao.atividades.find(a => a.anexo === 'I')?.abatimentos.icmsSubstituicaoTributaria || 0)}
              </strong>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-700/60">
              <span>Projeção Anual (12m):</span>
              <strong className="text-white font-mono">{formatarMoeda(apuracao.economiaAnualProjetada)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Recuperação Retroativa (5 anos):</span>
              <strong className="text-emerald-400 font-mono">{formatarMoeda(apuracao.potencialRecuperacao5Anos)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Seção 4: Tabela de Apuração por Atividade (Estrutura idêntica ao PGDAS-D) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-500" />
            <span>3. Memória Descritiva de Apuração por Atividade (PGDAS-D Oficial)</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            RBT12: {formatarMoeda(rbt12Num)}
          </span>
        </div>

        {apuracao.atividades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">Atividade / Anexo</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Receita Bruta</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Faixa</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Alíq. Nominal</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Dedução</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Alíq. Efetiva</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Abatimentos</th>
                  <th className="py-2.5 px-3 font-semibold text-right">DAS Devido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {apuracao.atividades.map((at, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-sans font-semibold text-slate-900">
                      <div>{at.nomeAtividade}</div>
                      <span className="text-[11px] font-mono text-slate-500 font-normal">
                        Anexo {at.anexo}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {formatarMoeda(at.receitaBruta)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px]">
                        Faixa {at.faixa}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {formatarPorcentagem(at.aliquotaNominal)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      {formatarMoeda(at.parcelaADeduzir)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-indigo-700">
                      {formatarPorcentagem(at.aliquotaEfetiva, 4)}
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-700 font-bold tabular-nums">
                      -{formatarMoeda(at.economiaAtividade)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 tabular-nums">
                      {formatarMoeda(at.valorDevidoAtividade)}
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-slate-300 font-bold bg-slate-100/70">
                  <td className="py-3 px-3 font-sans text-slate-900">TOTAL GERAL CONSOLIDADO</td>
                  <td className="py-3 px-3 text-right text-slate-900 tabular-nums">
                    {formatarMoeda(apuracao.faturamentoTotalMes)}
                  </td>
                  <td colSpan={4} className="text-center text-slate-500 font-sans text-[11px]">
                    Soma ponderada dos Anexos com o mesmo RBT12
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-800 tabular-nums">
                    -{formatarMoeda(apuracao.economiaTotalPeriodo)}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-900 text-sm tabular-nums">
                    {formatarMoeda(apuracao.dasTotalDevido)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-500">
            Nenhuma receita informada para este mês. Digite os valores acima ou importe seus arquivos XML.
          </div>
        )}
      </div>

      {/* Seção 5: Detalhamento por Tributo no DAS */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          4. Decomposição do DAS por Tributo Individual (IRPJ, CSLL, PIS, COFINS, CPP, ICMS, IPI, ISS)
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 font-mono text-center">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] font-sans text-slate-500 block">IRPJ</span>
            <strong className="text-xs text-slate-900">{formatarMoeda(apuracao.totaisPorTributo.irpj)}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] font-sans text-slate-500 block">CSLL</span>
            <strong className="text-xs text-slate-900">{formatarMoeda(apuracao.totaisPorTributo.csll)}</strong>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
            <span className="text-[10px] font-sans text-emerald-800 font-semibold block">PIS</span>
            <strong className="text-xs text-emerald-900">{formatarMoeda(apuracao.totaisPorTributo.pis)}</strong>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
            <span className="text-[10px] font-sans text-emerald-800 font-semibold block">COFINS</span>
            <strong className="text-xs text-emerald-900">{formatarMoeda(apuracao.totaisPorTributo.cofins)}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] font-sans text-slate-500 block">CPP</span>
            <strong className="text-xs text-slate-900">{formatarMoeda(apuracao.totaisPorTributo.cpp)}</strong>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
            <span className="text-[10px] font-sans text-indigo-800 font-semibold block">ICMS</span>
            <strong className="text-xs text-indigo-900">{formatarMoeda(apuracao.totaisPorTributo.icms)}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] font-sans text-slate-500 block">IPI</span>
            <strong className="text-xs text-slate-900">{formatarMoeda(apuracao.totaisPorTributo.ipi)}</strong>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
            <span className="text-[10px] font-sans text-purple-800 font-semibold block">ISS</span>
            <strong className="text-xs text-purple-900">{formatarMoeda(apuracao.totaisPorTributo.iss)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
