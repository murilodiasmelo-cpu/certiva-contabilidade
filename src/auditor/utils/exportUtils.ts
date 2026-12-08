import { ApuracaoSimplesCompleta, NFeDocument } from '../types/fiscal';
import { formatarMoeda, formatarPorcentagem } from './simplesNacional';
import { MunicipioIBGEResult, getMunicipioIBGESync, normalizarCodigoIBGE } from './ibgeMunicipios';

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined | null)[][]): void {
  const csvContent =
    '\uFEFF' +
    [
      headers.map(escapeCsvCell).join(';'),
      ...rows.map(row => row.map(escapeCsvCell).join(';')),
    ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportarItensCSV(documentos: NFeDocument[]): void {
  const headers = [
    'Documento',
    'Tipo',
    'Emitente',
    'CNPJ Emitente',
    'UF',
    'Emissao',
    'Item',
    'Codigo Produto',
    'Descricao',
    'NCM',
    'CFOP',
    'CST/CSOSN ICMS',
    'CST PIS/COFINS',
    'Monofasico PIS/COFINS',
    'ICMS-ST',
    'LC 224/2025',
    'LC 224 Devido (R$)',
    'Categoria',
    'Base Legal',
    'Qtd',
    'Unidade',
    'Valor Liquido (R$)',
  ];

  const rows: (string | number)[][] = [];

  documentos.forEach(doc => {
    doc.items.forEach(it => {
      rows.push([
        `${doc.tipoDocumento === 'servico' ? 'NFS-e' : doc.mod === '65' ? 'NFC-e' : 'NF-e'} ${doc.nNF}`,
        doc.tipoDocumento,
        doc.emitente.xNome,
        doc.emitente.CNPJ,
        doc.emitente.UF || '',
        doc.dEmiFormatted,
        it.nItem,
        it.cProd,
        it.xProd,
        it.NCM,
        it.CFOP,
        it.csosn || it.cstIcms || '',
        it.cstPis || '',
        it.isMonofasico ? 'SIM' : 'NAO',
        it.isIcmsST ? 'SIM' : 'NAO',
        it.entraLC224 ? 'ENTRA (0,925%)' : 'NAO ENTRA',
        (it.valorTotalDevidoLC224 || 0).toFixed(2).replace('.', ','),
        it.categoryLabel,
        it.legalBasis,
        it.qCom.toString().replace('.', ','),
        it.uCom,
        it.vLiquido.toFixed(2).replace('.', ','),
      ]);
    });
  });

  downloadCsv(`auditoria_itens_certiva_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}

export function exportarServicosNFSeCSV(
  documentos: NFeDocument[],
  atingeFatorR: boolean,
  municipiosMap: Record<string, MunicipioIBGEResult> = {}
): void {
  const headers = [
    'NFS-e',
    'Competencia',
    'Prestador',
    'CNPJ Prestador',
    'Municipio Prestador (XML)',
    'Tomador',
    'Codigo IBGE Prestacao (cLocPrestacao)',
    'Municipio da Prestacao (IBGE)',
    'UF Prestacao',
    'xLocPrestacao (XML)',
    'cTribNac',
    'Item LC 116',
    'Descricao Servico XML',
    'cNBS',
    'CNAE Correlato',
    'Descricao CNAE',
    'Regime Simples',
    'Anexo Aplicavel',
    'ISS Retido',
    'Aliquota ISS (%)',
    'Valor ISS (R$)',
    'Valor Servico (R$)',
    'Orientacao PGDAS-D',
  ];

  const rows = documentos
    .filter(d => d.tipoDocumento === 'servico')
    .map(doc => {
      const det = doc.servicoDetalhes;
      const aud = det?.auditoriaSimples;
      const codIBGE = normalizarCodigoIBGE(det?.cLocPrestacao);
      const ibge = codIBGE ? municipiosMap[codIBGE] || getMunicipioIBGESync(codIBGE) : undefined;
      const anexoAtivo = aud?.sujeitoFatorR
        ? atingeFatorR
          ? 'Anexo III (Fator R >= 28%)'
          : 'Anexo V (Fator R < 28%)'
        : `Anexo ${aud?.anexoComFatorR || det?.anexoSugerido || 'III'}`;

      return [
        doc.nNF,
        det?.dCompet || doc.dEmiFormatted,
        doc.emitente.xNome,
        doc.emitente.CNPJ,
        doc.emitente.xMun || '',
        doc.destinatario.xNome,
        codIBGE || 'NAO INFORMADO',
        ibge?.validadoIBGE ? ibge.nome : det?.xLocPrestacao || 'Nao localizado',
        ibge?.uf || '',
        det?.xLocPrestacao || '',
        det?.cTribNac || '',
        aud?.codigoLC116 || det?.itemListaServico || '',
        det?.xTribNac || aud?.xTribNac || '',
        det?.cNBS || '',
        aud?.cnaePrincipal || '',
        aud?.cnaeDescricao || '',
        aud?.regime || 'III_DIRETO',
        anexoAtivo,
        det?.issRetido ? 'SIM' : 'NAO',
        ((det?.aliquotaISS || 0) * 100).toFixed(2).replace('.', ','),
        (det?.vISS || 0).toFixed(2).replace('.', ','),
        (det?.vServicos ?? doc.totais.vNF).toFixed(2).replace('.', ','),
        aud?.orientacaoPgdas || '',
      ];
    });

  downloadCsv(`auditoria_nfse_certiva_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}

export function exportarRelatorioContadorCSV(
  simples: ApuracaoSimplesCompleta,
  documentos: NFeDocument[]
): void {
  const headers = [
    'Etapa / Campo PGDAS-D',
    'Valor a Declarar (R$)',
    'Orientacao Contabil',
  ];

  const rows: (string | number)[][] = simples.passoAPassoPgdas.map(p => [
    `${p.titulo} (${p.campo})`,
    p.valor.toFixed(2).replace('.', ','),
    p.instrucao,
  ]);

  rows.push(['', '', '']);
  rows.push(['RESUMO CONSOLIDADO', '', `Documentos auditados: ${documentos.length}`]);
  rows.push(['Faturamento Total do Mes', simples.faturamentoTotalMes.toFixed(2).replace('.', ','), 'Produtos + Servicos']);
  rows.push(['DAS Sem Segregacoes', simples.dasSemSegregacoes.toFixed(2).replace('.', ','), 'Cenario sem abatimentos']);
  rows.push(['DAS Correto a Recolher', simples.dasTotalDevido.toFixed(2).replace('.', ','), 'Apos segregacoes legais']);
  rows.push(['Economia Tributaria Mensal', simples.economiaTotalPeriodo.toFixed(2).replace('.', ','), `Projecao 12m: ${formatarMoeda(simples.economiaAnualProjetada)}`]);

  downloadCsv(`relatorio_pgdas_certiva_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
}

export function gerarTextoParaContador(
  simples: ApuracaoSimplesCompleta,
  nomeEmpresa: string,
  totalDocumentos: number
): string {
  const linhas: string[] = [
    '====================================================',
    'AUDITOR CERTIVA XML — RESUMO PARA APURACAO PGDAS-D',
    'Certiva Contabilidade | Grupo Certiva Participacoes',
    '====================================================',
    `Contribuinte: ${nomeEmpresa}`,
    `Documentos Auditados: ${totalDocumentos} arquivo(s) XML`,
    `Data da Auditoria: ${new Date().toLocaleDateString('pt-BR')}`,
    '',
    '1. SINTESE DE RECEITAS',
    `- Faturamento Total: ${formatarMoeda(simples.faturamentoTotalMes)}`,
    `- Receita Produtos (Comercio): ${formatarMoeda(simples.faturamentoProdutos)}`,
    `- Receita Monofasica PIS/COFINS: ${formatarMoeda(simples.faturamentoMonofasico)}`,
    `- Receita ICMS-ST: ${formatarMoeda(simples.faturamentoSubstituicaoTributaria)}`,
    `- Receita Servicos (NFS-e): ${formatarMoeda(simples.faturamentoServicos)}`,
    `- Fator R Estimado: ${simples.fatorR.fatorRPercent.toFixed(2)}% (${
      simples.fatorR.atingeFatorR ? 'Anexo III' : 'Anexo V'
    })`,
    '',
    '2. RESULTADO DO DAS',
    `- DAS Sem Segregacoes: ${formatarMoeda(simples.dasSemSegregacoes)}`,
    `- DAS Correto a Recolher: ${formatarMoeda(simples.dasTotalDevido)}`,
    `- Economia Mensal Apurada: ${formatarMoeda(simples.economiaTotalPeriodo)}`,
    `- Projecao Anual (12m): ${formatarMoeda(simples.economiaAnualProjetada)}`,
    `- Potencial Recuperacao 5 Anos: ${formatarMoeda(simples.potencialRecuperacao5Anos)}`,
    '',
    '3. PASSO A PASSO PGDAS-D',
  ];

  simples.passoAPassoPgdas.forEach((p, idx) => {
    linhas.push(`${idx + 1}. ${p.titulo}: ${formatarMoeda(p.valor)}`);
    linhas.push(`   Campo: ${p.campo}`);
    linhas.push(`   Orientacao: ${p.instrucao}`);
  });

  if (simples.atividades.length > 0) {
    linhas.push('', '4. ALIQUOTAS EFETIVAS POR ANEXO');
    simples.atividades.forEach(a => {
      linhas.push(
        `- Anexo ${a.anexo} (${a.nomeAtividade}): Faixa ${a.faixa} | Aliq. Efetiva ${formatarPorcentagem(
          a.aliquotaEfetiva,
          4
        )} | DAS ${formatarMoeda(a.valorDevidoAtividade)}`
      );
    });
  }

  return linhas.join('\n');
}
