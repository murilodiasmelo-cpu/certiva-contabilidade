/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  ShieldCheck, 
  TrendingUp, 
  Building, 
  Scale,
  Briefcase,
  ShoppingBag,
  Percent
} from 'lucide-react';
import { NFeDocument } from '../types/fiscal';
import { apurarSimplesNacionalCompleto, formatarMoeda, formatarPorcentagem } from '../utils/simplesNacional';
import { exportarRelatorioContadorCSV, exportarItensCSV, gerarTextoParaContador } from '../utils/exportUtils';

interface AccountantReportModuleProps {
  documentos: NFeDocument[];
}

export const AccountantReportModule: React.FC<AccountantReportModuleProps> = ({
  documentos,
}) => {
  const [copied, setCopied] = useState(false);

  // Totais do lote
  const docsProdutos = useMemo(() => documentos.filter(d => d.tipoDocumento !== 'servico'), [documentos]);
  const docsServicos = useMemo(() => documentos.filter(d => d.tipoDocumento === 'servico'), [documentos]);

  const faturamentoProdutos = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + d.totais.vNF, 0),
    [docsProdutos]
  );

  const faturamentoMonofasico = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + d.totais.totalMonofasico, 0),
    [docsProdutos]
  );

  const faturamentoST = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + (d.totais.totalIcmsST || 0), 0),
    [docsProdutos]
  );

  const valorIcmsSTRetido = useMemo(() => 
    docsProdutos.reduce((acc, d) => acc + (d.totais.totalValorIcmsSTRetido || 0), 0),
    [docsProdutos]
  );

  const faturamentoServicos = useMemo(() => 
    docsServicos.reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos || d.totais.vNF), 0),
    [docsServicos]
  );

  const faturamentoIssRetido = useMemo(() => 
    docsServicos.filter(d => d.servicoDetalhes?.issRetido).reduce((acc, d) => acc + (d.servicoDetalhes?.vServicos || d.totais.vNF), 0),
    [docsServicos]
  );

  const servicosPorRegime = useMemo(() => {
    let fatorR = 0;
    let anexoIIIDireto = 0;
    let anexoIV = 0;
    docsServicos.forEach(d => {
      const val = d.servicoDetalhes?.vServicos || d.totais.vNF;
      const aud = d.servicoDetalhes?.auditoriaSimples;
      if (aud?.regime === 'IV_DIRETO' || (!aud && d.servicoDetalhes?.anexoSugerido === 'IV')) {
        anexoIV += val;
      } else if (aud?.regime === 'III_DIRETO') {
        anexoIIIDireto += val;
      } else {
        fatorR += val;
      }
    });
    return { fatorR, anexoIIIDireto, anexoIV };
  }, [docsServicos]);

  const faturamentoTotal = faturamentoProdutos + faturamentoServicos;
  const rbt12Estimado = Math.max(180000, faturamentoTotal * 12);
  const fs12Estimado = rbt12Estimado * 0.28; // Estimativa padrão de 28% (Fator R elegível ao Anexo III)

  const simples = useMemo(() => {
    const comercioSemSegregacao = Math.max(0, faturamentoProdutos - faturamentoMonofasico - faturamentoST);
    return apurarSimplesNacionalCompleto({
      rbt12: rbt12Estimado,
      fs12: fs12Estimado,
      receitaComercioNormal: comercioSemSegregacao,
      receitaComercioMonofasico: faturamentoMonofasico,
      receitaComercioST: faturamentoST,
      receitaIndustria: 0,
      receitaServicoAnexoIII: servicosPorRegime.anexoIIIDireto,
      receitaServicoAnexoIV: servicosPorRegime.anexoIV,
      receitaServicoAnexoV: servicosPorRegime.fatorR,
      receitaServicoIssRetido: faturamentoIssRetido,
      sujeitoFatorR: servicosPorRegime.fatorR > 0,
    });
  }, [rbt12Estimado, fs12Estimado, faturamentoProdutos, faturamentoMonofasico, faturamentoST, servicosPorRegime, faturamentoIssRetido]);

  const emitentesUnicos = useMemo(() => {
    const map = new Map<string, string>();
    documentos.forEach(d => {
      if (d.emitente.CNPJ) {
        map.set(d.emitente.CNPJ, d.emitente.xNome);
      }
    });
    return Array.from(map.entries()).map(([cnpj, nome]) => ({ cnpj, nome }));
  }, [documentos]);

  const nomeEmpresaPrincipal = emitentesUnicos.length > 0 
    ? emitentesUnicos[0].nome 
    : 'EMPRESA AUDITADA NO SIMPLES NACIONAL';

  const handleCopyText = () => {
    const txt = gerarTextoParaContador(simples, nomeEmpresaPrincipal, documentos.length);
    navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (documentos.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800 mb-1">Nenhum documento fiscal carregado</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          O sistema está pronto e aguardando. Importe seus arquivos XML na aba de Importação para gerar o relatório executivo e as instruções do PGDAS-D para o seu contador.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra de Ações Superior */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs print:hidden">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Relatório de Auditoria & Segregação para a Contabilidade
          </h2>
          <span className="text-xs text-slate-500">
            Instruções técnicas para preenchimento no PGDAS-D (Produtos e Serviços)
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado!' : 'Copiar Resumo'}</span>
          </button>

          <button
            onClick={() => exportarRelatorioContadorCSV(simples, documentos)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV PGDAS-D</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-2xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / Salvar PDF</span>
          </button>
        </div>
      </div>

      {/* Relatório Estruturado para Impressão e Visualização */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 shadow-2xs space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Cabeçalho Corporativo Certiva */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                LAUDO DE AUDITORIA FISCAL
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 font-mono">
                Ref: {new Date().toLocaleDateString('pt-BR')}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              GRUPO CERTIVA PARTICIPAÇÕES
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              Departamento de Inteligência Tributária & Planejamento Contábil
            </p>
          </div>

          <div className="text-right text-xs text-slate-500 font-mono">
            <div>Documentos Auditados: <strong className="text-slate-900">{documentos.length} arquivo(s)</strong></div>
            <div>Notas de Produtos: <strong className="text-slate-900">{docsProdutos.length} NF-e/NFC-e</strong></div>
            <div>Notas de Serviços: <strong className="text-slate-900">{docsServicos.length} NFS-e</strong></div>
            <div>Base Normativa: <strong className="text-slate-900">LC 123/2006 e Resolução CGSN 140/169</strong></div>
          </div>
        </div>

        {/* Identificação das Empresas */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs space-y-2">
          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Building className="w-4 h-4 text-slate-500" />
            <span>Contribuinte(s) Identificado(s) nos Documentos Fiscais:</span>
          </div>
          {emitentesUnicos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono">
              {emitentesUnicos.map((e, idx) => (
                <div key={idx} className="bg-white p-2.5 rounded border border-slate-200">
                  <div className="font-bold text-slate-900">{e.nome}</div>
                  <div className="text-[11px] text-slate-500">CNPJ: {e.cnpj}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">Nenhum emitente detectado no lote.</p>
          )}
        </div>

        {/* Quadro 1: Síntese de Faturamento e Segregação */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-slate-500" />
            <span>1. Quadro Demonstrativo de Receitas (Produtos + Serviços)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <span className="text-[11px] font-sans font-medium text-slate-500 block mb-1">
                Faturamento Total Consolidado
              </span>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {formatarMoeda(simples.faturamentoTotalMes)}
              </div>
              <span className="text-[10px] font-sans text-slate-400 block mt-1">
                Soma produtos e serviços
              </span>
            </div>

            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
              <span className="text-[11px] font-sans font-bold text-indigo-800 block mb-1">
                Receita de Produtos (Comércio)
              </span>
              <div className="text-lg font-bold text-indigo-900 tabular-nums">
                {formatarMoeda(simples.faturamentoProdutos)}
              </div>
              <span className="text-[10px] font-sans text-indigo-700 block mt-1">
                Anexo I - Total NF-e / NFC-e
              </span>
            </div>

            <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
              <span className="text-[11px] font-sans font-bold text-emerald-800 block mb-1">
                Receita Monofásica (PIS/COFINS)
              </span>
              <div className="text-lg font-bold text-emerald-800 tabular-nums">
                {formatarMoeda(simples.faturamentoMonofasico)}
              </div>
              <span className="text-[10px] font-sans text-emerald-700 block mt-1">
                PIS/COFINS desonerados no DAS
              </span>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <span className="text-[11px] font-sans font-bold text-amber-900 block mb-1">
                Receita c/ ICMS-ST (Goiás / BR)
              </span>
              <div className="text-lg font-bold text-amber-900 tabular-nums">
                {formatarMoeda(simples.faturamentoSubstituicaoTributaria)}
              </div>
              <div className="text-[10px] font-sans text-amber-800 flex justify-between mt-1">
                <span>ST Retido: {formatarMoeda(valorIcmsSTRetido)}</span>
                <span className="font-semibold bg-amber-100 px-1 rounded">RCTE-GO</span>
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <span className="text-[11px] font-sans font-bold text-purple-800 block mb-1">
                Receita de Serviços (NFS-e)
              </span>
              <div className="text-lg font-bold text-purple-900 tabular-nums">
                {formatarMoeda(simples.faturamentoServicos)}
              </div>
              <span className="text-[10px] font-sans text-purple-700 block mt-1">
                Anexos III / IV / V
              </span>
            </div>
          </div>

          {/* Destaque Legal e Operacional da Substituição Tributária (Goiás & Legislação Geral) */}
          {faturamentoST > 0 && (
            <div className="mt-3 p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-950 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Substituição Tributária do ICMS - Legislação Aplicável (Goiás e Nacional):</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-900/90">
                Conforme o <strong>RCTE-GO (Decreto Estadual nº 4.852/1997, Anexo VIII)</strong> e a <strong>Lei Complementar nº 123/2006, art. 18, § 4º-A, inciso I</strong>, as saídas e revendas de mercadorias enquadradas em CFOPs de Substituição Tributária (ex.: 5.405, 5.403, 6.403, etc.) e CSOSNs como 500 / CSTs 60 já tiveram o recolhimento do ICMS retido anteriormente ou na operação própria. A receita de <strong>{formatarMoeda(faturamentoST)}</strong> deve ser declarada como "Com Substituição Tributária de ICMS" no PGDAS-D, desonerando integralmente a fração de ICMS da alíquota do Simples Nacional.
              </p>
            </div>
          )}

          {/* Quadro Específico de Auditoria das Notas Fiscais de Serviços (NFS-e) */}
          {docsServicos.length > 0 && (
            <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-600" />
                  <span>Enquadramento de Serviços (NFS-e) por Tipo de Serviço e CNAE</span>
                </span>
                <span className="font-mono text-slate-500">{docsServicos.length} NFS-e auditada(s)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-slate-500">
                      <th className="py-2 px-3 font-semibold">NFS-e</th>
                      <th className="py-2 px-3 font-semibold">cTribNac / LC 116</th>
                      <th className="py-2 px-3 font-semibold">CNAE Correlato</th>
                      <th className="py-2 px-3 font-semibold">Enquadramento Simples Nacional</th>
                      <th className="py-2 px-3 font-semibold text-right">Valor (R$)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {docsServicos.map(doc => {
                      const det = doc.servicoDetalhes;
                      const aud = det?.auditoriaSimples;
                      return (
                        <tr key={doc.id}>
                          <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                            nº {doc.nNF}
                          </td>
                          <td className="py-2 px-3">
                            <span className="font-mono text-slate-800">{det?.cTribNac || '—'}</span>
                            <span className="text-slate-400"> · </span>
                            <span className="text-slate-700">{det?.xTribNac || aud?.xTribNac || 'Serviço'}</span>
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-800">
                            {aud?.cnaePrincipal || '—'} · <span className="font-sans text-slate-600">{aud?.cnaeDescricao || ''}</span>
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900">
                            {aud?.anexoResumoLabel || `Anexo ${det?.anexoSugerido || 'III'}`}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                            {formatarMoeda(det?.vServicos ?? doc.totais.vNF)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Quadro 2: Instruções Práticas para o Contador no PGDAS-D */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>2. Passo a Passo Oficial para Preenchimento no PGDAS-D</span>
          </h3>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-4 font-semibold w-1/4">Etapa / Campo no PGDAS-D</th>
                  <th className="py-2.5 px-4 font-semibold w-1/4">Valor a Declarar (R$)</th>
                  <th className="py-2.5 px-4 font-semibold">Orientação Contábil Específica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {simples.passoAPassoPgdas.map((passo, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{passo.titulo}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{passo.campo}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 tabular-nums">
                      {formatarMoeda(passo.valor)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-relaxed">
                      {passo.instrucao}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quadro 3: Oportunidades de Economia & Restituição Tributária */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>3. Sugestões de Economia Tributária e Recuperação Retroativa</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center justify-between">
                <span>Economia Mensal e Anual Estimada</span>
                <span className="text-emerald-700 font-mono font-bold">{formatarMoeda(simples.economiaTotalPeriodo)}/mês</span>
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Ao aplicar a segregação no PGDAS-D mensalmente, a empresa deixa de pagar <strong className="text-slate-900">{formatarMoeda(simples.economiaTotalPeriodo)}</strong> a cada guia DAS. 
                Em 12 meses, a economia acumulada estimada atinge <strong className="text-emerald-700 font-mono">{formatarMoeda(simples.economiaAnualProjetada)}</strong>.
              </p>
            </div>

            <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-4 space-y-2 text-xs">
              <h4 className="font-bold text-emerald-950 flex items-center justify-between">
                <span>Restituição Retroativa de 5 Anos (60 Meses)</span>
                <span className="text-emerald-800 font-mono font-bold">{formatarMoeda(simples.potencialRecuperacao5Anos)}</span>
              </h4>
              <p className="text-emerald-900 leading-relaxed">
                Caso a empresa não tenha realizado a segregação nos últimos 5 anos, é possível solicitar a <strong>restituição administrativa direta em conta corrente</strong> no portal e-CAC da Receita Federal (PER/DCOMP do Simples Nacional) ou compensação nos próximos tributos.
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé de Assinatura */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            <div>Auditoria realizada por: <strong>IMPORTADOR GRUPO CERTIVA PARTICIPAÇÕES</strong></div>
            <div>Sistema Integrado de Auditoria Fiscal de Mercadorias e Serviços</div>
          </div>
          <div className="font-mono text-[11px] text-right">
            <div>Chave de Autenticidade do Relatório:</div>
            <div className="text-slate-700">GC-{Date.now().toString(36).toUpperCase()}-SIMPLES-BR</div>
          </div>
        </div>
      </div>
    </div>
  );
};
