import {
  AliquotaEfetivaResult,
  AnexoSimples,
  ApuracaoAtividadeSimples,
  ApuracaoSimplesCompleta,
  FaixaSimples,
  FatorRResult,
  PassoPgdasD,
  ReparticaoTributos,
  SimplesNacionalConfig,
} from '../types/fiscal';

// Tabelas Oficiais da Lei Complementar nº 123/2006 (Redação LC 155/2016 - Vigente)

export const TABELA_ANEXO_I: FaixaSimples[] = [
  {
    faixa: 1,
    limiteMin: 0,
    limiteMax: 180000,
    aliquotaNominal: 0.04,
    parcelaADeduzir: 0,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1274, pis: 0.0276, cpp: 0.415, icms: 0.34, ipi: 0, iss: 0 },
  },
  {
    faixa: 2,
    limiteMin: 180000.01,
    limiteMax: 360000,
    aliquotaNominal: 0.073,
    parcelaADeduzir: 5940,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1274, pis: 0.0276, cpp: 0.415, icms: 0.34, ipi: 0, iss: 0 },
  },
  {
    faixa: 3,
    limiteMin: 360000.01,
    limiteMax: 720000,
    aliquotaNominal: 0.095,
    parcelaADeduzir: 13860,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1274, pis: 0.0276, cpp: 0.42, icms: 0.335, ipi: 0, iss: 0 },
  },
  {
    faixa: 4,
    limiteMin: 720000.01,
    limiteMax: 1800000,
    aliquotaNominal: 0.107,
    parcelaADeduzir: 22500,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1274, pis: 0.0276, cpp: 0.42, icms: 0.335, ipi: 0, iss: 0 },
  },
  {
    faixa: 5,
    limiteMin: 1800000.01,
    limiteMax: 3600000,
    aliquotaNominal: 0.143,
    parcelaADeduzir: 87300,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1274, pis: 0.0276, cpp: 0.42, icms: 0.335, ipi: 0, iss: 0 },
  },
  {
    faixa: 6,
    limiteMin: 3600000.01,
    limiteMax: 4800000,
    aliquotaNominal: 0.19,
    parcelaADeduzir: 378000,
    reparticao: { irpj: 0.135, csll: 0.1, cofins: 0.2827, pis: 0.0613, cpp: 0.421, icms: 0, ipi: 0, iss: 0 },
  },
];

export const TABELA_ANEXO_II: FaixaSimples[] = [
  {
    faixa: 1,
    limiteMin: 0,
    limiteMax: 180000,
    aliquotaNominal: 0.045,
    parcelaADeduzir: 0,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1151, pis: 0.0249, cpp: 0.375, ipi: 0.075, icms: 0.32, iss: 0 },
  },
  {
    faixa: 2,
    limiteMin: 180000.01,
    limiteMax: 360000,
    aliquotaNominal: 0.078,
    parcelaADeduzir: 5940,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1151, pis: 0.0249, cpp: 0.375, ipi: 0.075, icms: 0.32, iss: 0 },
  },
  {
    faixa: 3,
    limiteMin: 360000.01,
    limiteMax: 720000,
    aliquotaNominal: 0.1,
    parcelaADeduzir: 13860,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1151, pis: 0.0249, cpp: 0.375, ipi: 0.075, icms: 0.32, iss: 0 },
  },
  {
    faixa: 4,
    limiteMin: 720000.01,
    limiteMax: 1800000,
    aliquotaNominal: 0.112,
    parcelaADeduzir: 22500,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1151, pis: 0.0249, cpp: 0.375, ipi: 0.075, icms: 0.32, iss: 0 },
  },
  {
    faixa: 5,
    limiteMin: 1800000.01,
    limiteMax: 3600000,
    aliquotaNominal: 0.147,
    parcelaADeduzir: 85500,
    reparticao: { irpj: 0.055, csll: 0.035, cofins: 0.1151, pis: 0.0249, cpp: 0.375, ipi: 0.075, icms: 0.32, iss: 0 },
  },
  {
    faixa: 6,
    limiteMin: 3600000.01,
    limiteMax: 4800000,
    aliquotaNominal: 0.3,
    parcelaADeduzir: 720000,
    reparticao: { irpj: 0.085, csll: 0.075, cofins: 0.2096, pis: 0.0454, cpp: 0.235, ipi: 0.35, icms: 0, iss: 0 },
  },
];

export const TABELA_ANEXO_III: FaixaSimples[] = [
  {
    faixa: 1,
    limiteMin: 0,
    limiteMax: 180000,
    aliquotaNominal: 0.06,
    parcelaADeduzir: 0,
    reparticao: { irpj: 0.04, csll: 0.035, cofins: 0.1282, pis: 0.0278, cpp: 0.434, icms: 0, ipi: 0, iss: 0.335 },
  },
  {
    faixa: 2,
    limiteMin: 180000.01,
    limiteMax: 360000,
    aliquotaNominal: 0.112,
    parcelaADeduzir: 9360,
    reparticao: { irpj: 0.04, csll: 0.035, cofins: 0.1405, pis: 0.0305, cpp: 0.434, icms: 0, ipi: 0, iss: 0.32 },
  },
  {
    faixa: 3,
    limiteMin: 360000.01,
    limiteMax: 720000,
    aliquotaNominal: 0.135,
    parcelaADeduzir: 17640,
    reparticao: { irpj: 0.04, csll: 0.035, cofins: 0.1364, pis: 0.0296, cpp: 0.434, icms: 0, ipi: 0, iss: 0.325 },
  },
  {
    faixa: 4,
    limiteMin: 720000.01,
    limiteMax: 1800000,
    aliquotaNominal: 0.16,
    parcelaADeduzir: 35640,
    reparticao: { irpj: 0.04, csll: 0.035, cofins: 0.1364, pis: 0.0296, cpp: 0.434, icms: 0, ipi: 0, iss: 0.325 },
  },
  {
    faixa: 5,
    limiteMin: 1800000.01,
    limiteMax: 3600000,
    aliquotaNominal: 0.21,
    parcelaADeduzir: 125640,
    reparticao: { irpj: 0.04, csll: 0.035, cofins: 0.1282, pis: 0.0278, cpp: 0.434, icms: 0, ipi: 0, iss: 0.335 },
  },
  {
    faixa: 6,
    limiteMin: 3600000.01,
    limiteMax: 4800000,
    aliquotaNominal: 0.33,
    parcelaADeduzir: 648000,
    reparticao: { irpj: 0.35, csll: 0.15, cofins: 0.1603, pis: 0.0347, cpp: 0.305, icms: 0, ipi: 0, iss: 0 },
  },
];

export const TABELA_ANEXO_IV: FaixaSimples[] = [
  {
    faixa: 1,
    limiteMin: 0,
    limiteMax: 180000,
    aliquotaNominal: 0.045,
    parcelaADeduzir: 0,
    reparticao: { irpj: 0.188, csll: 0.152, cofins: 0.1767, pis: 0.0383, cpp: 0, icms: 0, ipi: 0, iss: 0.445 },
  },
  {
    faixa: 2,
    limiteMin: 180000.01,
    limiteMax: 360000,
    aliquotaNominal: 0.09,
    parcelaADeduzir: 8100,
    reparticao: { irpj: 0.198, csll: 0.152, cofins: 0.2055, pis: 0.0445, cpp: 0, icms: 0, ipi: 0, iss: 0.4 },
  },
  {
    faixa: 3,
    limiteMin: 360000.01,
    limiteMax: 720000,
    aliquotaNominal: 0.102,
    parcelaADeduzir: 12420,
    reparticao: { irpj: 0.208, csll: 0.152, cofins: 0.1973, pis: 0.0427, cpp: 0, icms: 0, ipi: 0, iss: 0.4 },
  },
  {
    faixa: 4,
    limiteMin: 720000.01,
    limiteMax: 1800000,
    aliquotaNominal: 0.14,
    parcelaADeduzir: 39780,
    reparticao: { irpj: 0.178, csll: 0.192, cofins: 0.189, pis: 0.041, cpp: 0, icms: 0, ipi: 0, iss: 0.4 },
  },
  {
    faixa: 5,
    limiteMin: 1800000.01,
    limiteMax: 3600000,
    aliquotaNominal: 0.22,
    parcelaADeduzir: 183780,
    reparticao: { irpj: 0.188, csll: 0.192, cofins: 0.1808, pis: 0.0392, cpp: 0, icms: 0, ipi: 0, iss: 0.4 },
  },
  {
    faixa: 6,
    limiteMin: 3600000.01,
    limiteMax: 4800000,
    aliquotaNominal: 0.33,
    parcelaADeduzir: 828000,
    reparticao: { irpj: 0.535, csll: 0.215, cofins: 0.2055, pis: 0.0445, cpp: 0, icms: 0, ipi: 0, iss: 0 },
  },
];

export const TABELA_ANEXO_V: FaixaSimples[] = [
  {
    faixa: 1,
    limiteMin: 0,
    limiteMax: 180000,
    aliquotaNominal: 0.155,
    parcelaADeduzir: 0,
    reparticao: { irpj: 0.25, csll: 0.15, cofins: 0.141, pis: 0.0305, cpp: 0.2885, icms: 0, ipi: 0, iss: 0.14 },
  },
  {
    faixa: 2,
    limiteMin: 180000.01,
    limiteMax: 360000,
    aliquotaNominal: 0.18,
    parcelaADeduzir: 4500,
    reparticao: { irpj: 0.23, csll: 0.15, cofins: 0.141, pis: 0.0305, cpp: 0.2785, icms: 0, ipi: 0, iss: 0.17 },
  },
  {
    faixa: 3,
    limiteMin: 360000.01,
    limiteMax: 720000,
    aliquotaNominal: 0.195,
    parcelaADeduzir: 9900,
    reparticao: { irpj: 0.24, csll: 0.15, cofins: 0.1492, pis: 0.0323, cpp: 0.2385, icms: 0, ipi: 0, iss: 0.19 },
  },
  {
    faixa: 4,
    limiteMin: 720000.01,
    limiteMax: 1800000,
    aliquotaNominal: 0.205,
    parcelaADeduzir: 17100,
    reparticao: { irpj: 0.21, csll: 0.15, cofins: 0.1574, pis: 0.0341, cpp: 0.2385, icms: 0, ipi: 0, iss: 0.21 },
  },
  {
    faixa: 5,
    limiteMin: 1800000.01,
    limiteMax: 3600000,
    aliquotaNominal: 0.23,
    parcelaADeduzir: 62100,
    reparticao: { irpj: 0.23, csll: 0.125, cofins: 0.141, pis: 0.0305, cpp: 0.2385, icms: 0, ipi: 0, iss: 0.235 },
  },
  {
    faixa: 6,
    limiteMin: 3600000.01,
    limiteMax: 4800000,
    aliquotaNominal: 0.305,
    parcelaADeduzir: 540000,
    reparticao: { irpj: 0.35, csll: 0.155, cofins: 0.1644, pis: 0.0356, cpp: 0.295, icms: 0, ipi: 0, iss: 0 },
  },
];

function getTabelaPorAnexo(anexo: AnexoSimples): FaixaSimples[] {
  switch (anexo) {
    case 'I':
      return TABELA_ANEXO_I;
    case 'II':
      return TABELA_ANEXO_II;
    case 'III':
      return TABELA_ANEXO_III;
    case 'IV':
      return TABELA_ANEXO_IV;
    case 'V':
      return TABELA_ANEXO_V;
  }
}

export function formatarMoeda(valor: number): string {
  const seguro = Number.isFinite(valor) ? valor : 0;
  return seguro.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatarPorcentagem(valorDecimal: number, casasDecimais: number = 2): string {
  const seguro = Number.isFinite(valorDecimal) ? valorDecimal * 100 : 0;
  return `${seguro.toLocaleString('pt-BR', {
    minimumFractionDigits: casasDecimais,
    maximumFractionDigits: casasDecimais,
  })}%`;
}

export function calcularAliquotaEfetiva(
  rbt12: number,
  anexo: AnexoSimples
): AliquotaEfetivaResult {
  const tabela = getTabelaPorAnexo(anexo);
  const rbtSeguro = Math.max(0, rbt12);

  const faixaObj =
    tabela.find(f => rbtSeguro <= f.limiteMax) || tabela[tabela.length - 1];

  const aliquotaEfetiva =
    rbtSeguro > 0
      ? Math.max(0, (rbtSeguro * faixaObj.aliquotaNominal - faixaObj.parcelaADeduzir) / rbtSeguro)
      : faixaObj.aliquotaNominal;

  return {
    faixa: faixaObj.faixa,
    aliquotaNominal: faixaObj.aliquotaNominal,
    parcelaADeduzir: faixaObj.parcelaADeduzir,
    aliquotaEfetiva,
    reparticao: faixaObj.reparticao,
  };
}

export function calcularFatorR(fs12: number, rbt12: number): FatorRResult {
  const rbtSeguro = Math.max(0, rbt12);
  const fsSeguro = Math.max(0, fs12);
  const fatorR = rbtSeguro > 0 ? fsSeguro / rbtSeguro : 0;
  const fatorRPercent = fatorR * 100;
  const atingeFatorR = fatorR >= 0.28;
  const folhaNecessaria28 = rbtSeguro * 0.28;
  const diferencaParaAtingir28 = atingeFatorR ? 0 : Math.max(0, folhaNecessaria28 - fsSeguro);

  const aliqIII = calcularAliquotaEfetiva(Math.max(1, rbtSeguro), 'III').aliquotaEfetiva;
  const aliqV = calcularAliquotaEfetiva(Math.max(1, rbtSeguro), 'V').aliquotaEfetiva;
  const economiaEstimadaAnual = Math.max(0, rbtSeguro * (aliqV - aliqIII));

  return {
    fatorR,
    fatorRPercent,
    atingeFatorR,
    diferencaParaAtingir28,
    economiaEstimadaAnual,
  };
}

export function apurarSimplesNacionalCompleto(
  config: SimplesNacionalConfig
): ApuracaoSimplesCompleta {
  const rbt12 = Math.max(0, config.rbt12);
  const fs12 = Math.max(0, config.fs12);
  const fatorR = calcularFatorR(fs12, rbt12);

  const atividades: ApuracaoAtividadeSimples[] = [];
  const passoAPassoPgdas: PassoPgdasD[] = [];

  const totaisPorTributo: ReparticaoTributos = {
    irpj: 0,
    csll: 0,
    cofins: 0,
    pis: 0,
    cpp: 0,
    icms: 0,
    ipi: 0,
    iss: 0,
  };

  const somarTributos = (t: ReparticaoTributos) => {
    totaisPorTributo.irpj += t.irpj;
    totaisPorTributo.csll += t.csll;
    totaisPorTributo.cofins += t.cofins;
    totaisPorTributo.pis += t.pis;
    totaisPorTributo.cpp += t.cpp;
    totaisPorTributo.icms += t.icms;
    totaisPorTributo.ipi += t.ipi;
    totaisPorTributo.iss += t.iss;
  };

  // 1. Comércio (Anexo I)
  const receitaComercioTotal =
    Math.max(0, config.receitaComercioNormal) +
    Math.max(0, config.receitaComercioMonofasico) +
    Math.max(0, config.receitaComercioST);

  if (receitaComercioTotal > 0) {
    const calcI = calcularAliquotaEfetiva(rbt12, 'I');
    const rep = calcI.reparticao;
    const valorSemSegregacao = receitaComercioTotal * calcI.aliquotaEfetiva;

    const abatPisCofins =
      Math.max(0, config.receitaComercioMonofasico) *
      calcI.aliquotaEfetiva *
      (rep.pis + rep.cofins);

    const abatIcmsST =
      Math.max(0, config.receitaComercioST) *
      calcI.aliquotaEfetiva *
      rep.icms;

    const economiaAtividade = abatPisCofins + abatIcmsST;
    const valorDevidoAtividade = Math.max(0, valorSemSegregacao - economiaAtividade);

    const basePisCofinsTributada = Math.max(0, receitaComercioTotal - config.receitaComercioMonofasico);
    const baseIcmsTributada = Math.max(0, receitaComercioTotal - config.receitaComercioST);

    const trib: ReparticaoTributos = {
      irpj: receitaComercioTotal * calcI.aliquotaEfetiva * rep.irpj,
      csll: receitaComercioTotal * calcI.aliquotaEfetiva * rep.csll,
      pis: basePisCofinsTributada * calcI.aliquotaEfetiva * rep.pis,
      cofins: basePisCofinsTributada * calcI.aliquotaEfetiva * rep.cofins,
      cpp: receitaComercioTotal * calcI.aliquotaEfetiva * rep.cpp,
      icms: baseIcmsTributada * calcI.aliquotaEfetiva * rep.icms,
      ipi: 0,
      iss: 0,
    };

    somarTributos(trib);

    atividades.push({
      nomeAtividade: 'Revenda de Mercadorias (Comércio)',
      anexo: 'I',
      receitaBruta: receitaComercioTotal,
      faixa: calcI.faixa,
      aliquotaNominal: calcI.aliquotaNominal,
      parcelaADeduzir: calcI.parcelaADeduzir,
      aliquotaEfetiva: calcI.aliquotaEfetiva,
      valorSemSegregacao,
      valorDevidoAtividade,
      economiaAtividade,
      abatimentos: {
        pisCofinsMonofasico: abatPisCofins,
        icmsSubstituicaoTributaria: abatIcmsST,
        issRetido: 0,
      },
      tributos: trib,
    });

    if (config.receitaComercioNormal > 0) {
      passoAPassoPgdas.push({
        titulo: 'Anexo I · Revenda Normal (Sem ST / Sem Monofásico)',
        campo: 'Revenda de mercadorias, exceto para o exterior — Sem substituição tributária',
        valor: config.receitaComercioNormal,
        instrucao:
          'Declarar como tributação integral de ICMS, PIS e COFINS no Anexo I do PGDAS-D.',
      });
    }

    if (config.receitaComercioMonofasico > 0) {
      passoAPassoPgdas.push({
        titulo: 'Anexo I · Revenda com PIS/COFINS Monofásico',
        campo: 'Revenda de mercadorias — Tributação monofásica de PIS e COFINS',
        valor: config.receitaComercioMonofasico,
        instrucao: `Selecionar "Tributação Monofásica" para PIS e COFINS nesta parcela para abater ${formatarMoeda(
          abatPisCofins
        )} na guia DAS.`,
      });
    }

    if (config.receitaComercioST > 0) {
      passoAPassoPgdas.push({
        titulo: 'Anexo I · Revenda com ICMS Substituição Tributária (ST)',
        campo: 'Revenda de mercadorias — Com substituição tributária de ICMS',
        valor: config.receitaComercioST,
        instrucao: `Marcar "Substituição Tributária" para o ICMS nesta parcela (CFOP 5.405 / CSOSN 500 — RCTE-GO Anexo VIII), desonerando ${formatarMoeda(
          abatIcmsST
        )} do DAS.`,
      });
    }
  }

  // 2. Indústria (Anexo II)
  if (config.receitaIndustria > 0) {
    const calcII = calcularAliquotaEfetiva(rbt12, 'II');
    const rep = calcII.reparticao;
    const valorDevido = config.receitaIndustria * calcII.aliquotaEfetiva;

    const trib: ReparticaoTributos = {
      irpj: valorDevido * rep.irpj,
      csll: valorDevido * rep.csll,
      pis: valorDevido * rep.pis,
      cofins: valorDevido * rep.cofins,
      cpp: valorDevido * rep.cpp,
      icms: valorDevido * rep.icms,
      ipi: valorDevido * rep.ipi,
      iss: 0,
    };

    somarTributos(trib);

    atividades.push({
      nomeAtividade: 'Venda de Mercadorias Industrializadas',
      anexo: 'II',
      receitaBruta: config.receitaIndustria,
      faixa: calcII.faixa,
      aliquotaNominal: calcII.aliquotaNominal,
      parcelaADeduzir: calcII.parcelaADeduzir,
      aliquotaEfetiva: calcII.aliquotaEfetiva,
      valorSemSegregacao: valorDevido,
      valorDevidoAtividade: valorDevido,
      economiaAtividade: 0,
      abatimentos: { pisCofinsMonofasico: 0, icmsSubstituicaoTributaria: 0, issRetido: 0 },
      tributos: trib,
    });

    passoAPassoPgdas.push({
      titulo: 'Anexo II · Venda de Mercadorias Industrializadas',
      campo: 'Venda de mercadorias industrializadas pelo contribuinte',
      valor: config.receitaIndustria,
      instrucao: 'Declarar no Anexo II do PGDAS-D conforme faixa de RBT12.',
    });
  }

  // 3. Serviços (Anexo III, Anexo IV, Anexo V / Fator R)
  const totalServicos =
    Math.max(0, config.receitaServicoAnexoIII) +
    Math.max(0, config.receitaServicoAnexoIV) +
    Math.max(0, config.receitaServicoAnexoV);

  let issRetidoRestante = Math.min(Math.max(0, config.receitaServicoIssRetido), totalServicos);

  const processarBlocoServico = (
    valorReceita: number,
    anexoAplicado: AnexoSimples,
    nomeAtividade: string
  ) => {
    if (valorReceita <= 0) return;

    const calc = calcularAliquotaEfetiva(rbt12, anexoAplicado);
    const rep = calc.reparticao;
    const retidoNesteBloco = Math.min(valorReceita, issRetidoRestante);
    issRetidoRestante = Math.max(0, issRetidoRestante - retidoNesteBloco);

    const valorSemSegregacao = valorReceita * calc.aliquotaEfetiva;
    const abatIss = retidoNesteBloco * calc.aliquotaEfetiva * rep.iss;
    const valorDevido = Math.max(0, valorSemSegregacao - abatIss);

    const trib: ReparticaoTributos = {
      irpj: valorReceita * calc.aliquotaEfetiva * rep.irpj,
      csll: valorReceita * calc.aliquotaEfetiva * rep.csll,
      pis: valorReceita * calc.aliquotaEfetiva * rep.pis,
      cofins: valorReceita * calc.aliquotaEfetiva * rep.cofins,
      cpp: valorReceita * calc.aliquotaEfetiva * rep.cpp,
      icms: 0,
      ipi: 0,
      iss: Math.max(0, valorReceita - retidoNesteBloco) * calc.aliquotaEfetiva * rep.iss,
    };

    somarTributos(trib);

    atividades.push({
      nomeAtividade,
      anexo: anexoAplicado,
      receitaBruta: valorReceita,
      faixa: calc.faixa,
      aliquotaNominal: calc.aliquotaNominal,
      parcelaADeduzir: calc.parcelaADeduzir,
      aliquotaEfetiva: calc.aliquotaEfetiva,
      valorSemSegregacao,
      valorDevidoAtividade: valorDevido,
      economiaAtividade: abatIss,
      abatimentos: {
        pisCofinsMonofasico: 0,
        icmsSubstituicaoTributaria: 0,
        issRetido: abatIss,
      },
      tributos: trib,
    });

    const semRetencao = Math.max(0, valorReceita - retidoNesteBloco);
    if (semRetencao > 0) {
      passoAPassoPgdas.push({
        titulo: `Anexo ${anexoAplicado} · ${nomeAtividade} (ISS no DAS)`,
        campo: `Prestação de serviços — Anexo ${anexoAplicado} sem retenção de ISS`,
        valor: semRetencao,
        instrucao:
          anexoAplicado === 'IV'
            ? 'Declarar no Anexo IV sem retenção de ISS e recolher a CPP (20% INSS patronal) em guia separada (DCTFWeb).'
            : `Declarar no Anexo ${anexoAplicado} do PGDAS-D sem retenção de ISS (alíquota efetiva ${formatarPorcentagem(
                calc.aliquotaEfetiva
              )}).`,
      });
    }

    if (retidoNesteBloco > 0) {
      passoAPassoPgdas.push({
        titulo: `Anexo ${anexoAplicado} · Serviços com Retenção de ISS`,
        campo: `Prestação de serviços — Anexo ${anexoAplicado} COM retenção/substituição tributária de ISS`,
        valor: retidoNesteBloco,
        instrucao: `Segregar esta receita com ISS retido na fonte para deduzir ${formatarMoeda(
          abatIss
        )} da guia DAS e evitar bitributação municipal.`,
      });
    }
  };

  if (config.receitaServicoAnexoIII > 0) {
    processarBlocoServico(
      config.receitaServicoAnexoIII,
      'III',
      'Prestação de Serviços (Anexo III Direto)'
    );
  }

  if (config.receitaServicoAnexoIV > 0) {
    processarBlocoServico(
      config.receitaServicoAnexoIV,
      'IV',
      'Prestação de Serviços (Anexo IV · CPP fora do DAS)'
    );
  }

  if (config.receitaServicoAnexoV > 0) {
    const anexoFatorR: AnexoSimples =
      config.sujeitoFatorR && fatorR.atingeFatorR ? 'III' : 'V';
    processarBlocoServico(
      config.receitaServicoAnexoV,
      anexoFatorR,
      config.sujeitoFatorR
        ? fatorR.atingeFatorR
          ? 'Serviços Sujeitos ao Fator R (Fator R ≥ 28% → Anexo III)'
          : 'Serviços Sujeitos ao Fator R (Fator R < 28% → Anexo V)'
        : 'Prestação de Serviços (Anexo V)'
    );
  }

  const faturamentoProdutos = receitaComercioTotal + Math.max(0, config.receitaIndustria);
  const faturamentoTotalMes = faturamentoProdutos + totalServicos;
  const dasSemSegregacoes = atividades.reduce((acc, a) => acc + a.valorSemSegregacao, 0);
  const dasTotalDevido = atividades.reduce((acc, a) => acc + a.valorDevidoAtividade, 0);
  const economiaTotalPeriodo = Math.max(0, dasSemSegregacoes - dasTotalDevido);

  return {
    rbt12,
    fs12,
    fatorR,
    faturamentoTotalMes,
    faturamentoProdutos,
    faturamentoMonofasico: Math.max(0, config.receitaComercioMonofasico),
    faturamentoSubstituicaoTributaria: Math.max(0, config.receitaComercioST),
    faturamentoServicos: totalServicos,
    dasSemSegregacoes,
    dasTotalDevido,
    economiaTotalPeriodo,
    economiaAnualProjetada: economiaTotalPeriodo * 12,
    potencialRecuperacao5Anos: economiaTotalPeriodo * 60,
    atividades,
    totaisPorTributo,
    passoAPassoPgdas,
  };
}
