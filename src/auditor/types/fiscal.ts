export type AnexoSimples = 'I' | 'II' | 'III' | 'IV' | 'V';

export type MonofasicoCategory =
  | 'medicamentos_farmaceuticos'
  | 'cosmeticos_perfumaria'
  | 'bebidas_frias'
  | 'autodepecas_pneus'
  | 'combustiveis_lubrificantes'
  | 'veiculos_maquinas'
  | 'normal'
  | 'servico';

export type RegimeAnexoServico =
  | 'III_DIRETO'
  | 'III_FATOR_R'
  | 'IV_DIRETO'
  | 'V_DIRETO';

export interface ServicoAuditoriaSimples {
  codigoLC116: string;
  xTribNac: string;
  cnaePrincipal: string;
  cnaeCodigoNumerico: string;
  cnaeDescricao: string;
  regime: RegimeAnexoServico;
  sujeitoFatorR: boolean;
  anexoComFatorR: AnexoSimples;
  anexoSemFatorR: AnexoSimples;
  anexoResumoLabel: string;
  diagnostico: string;
  baseLegal: string;
  orientacaoPgdas: string;
  alertas: string[];
}

export interface NFSeServicoData {
  discriminacao: string;
  vServicos: number;
  vDeducoes: number;
  vDescIncond: number;
  vDescCond: number;
  vBC: number;
  aliquotaISS: number;
  vISS: number;
  issRetido: boolean;
  anexoSugerido?: AnexoSimples;
  cTribNac?: string;
  xTribNac?: string;
  cTribMun?: string;
  xTribMun?: string;
  itemListaServico?: string;
  cNBS?: string;
  xNBS?: string;
  verAplic?: string;
  dCompet?: string;
  cLocPrestacao?: string;
  xLocPrestacao?: string;
  cLocIncid?: string;
  xLocIncid?: string;
  opSimpNac?: string;
  pTotTribSN?: number;
  auditoriaSimples?: ServicoAuditoriaSimples;
}

export interface NFeItem {
  id: string;
  nItem: number;
  cProd: string;
  cEAN?: string;
  xProd: string;
  NCM: string;
  CFOP: string;
  uCom: string;
  qCom: number;
  vUnCom: number;
  vProd: number;
  vDesc?: number;
  vLiquido: number;
  cstIcms?: string;
  csosn?: string;
  cstPis?: string;
  cstCofins?: string;
  vIcmsST?: number;
  vIcmsSTRet?: number;
  isMonofasico: boolean;
  isIcmsST: boolean;
  cfopST?: boolean;
  legislacaoST?: string;
  category: MonofasicoCategory;
  categoryLabel: string;
  legalBasis: string;
  hasAuditAlert: boolean;
  auditNotes: string[];
  entraLC224?: boolean;
  statusLC224Label?: string;
  motivoLC224?: string;
  impactoMT_LC224?: string;
  valorBaseLC224?: number;
  valorPisLC224?: number;
  valorCofinsLC224?: number;
  valorTotalDevidoLC224?: number;
}

export interface NFeDocument {
  id: string;
  fileName: string;
  tipoDocumento: 'produto' | 'servico';
  chNFe: string;
  nNF: string;
  serie: string;
  mod: string;
  dEmi: string;
  dEmiFormatted: string;
  emitente: {
    CNPJ: string;
    xNome: string;
    xFant?: string;
    UF?: string;
    IM?: string;
    xMun?: string;
  };
  destinatario: {
    CNPJorCPF?: string;
    xNome: string;
    UF?: string;
  };
  totais: {
    vProd: number;
    vNF: number;
    vISS?: number;
    totalServicos?: number;
    totalMonofasico: number;
    totalIcmsST: number;
    totalValorIcmsSTRetido?: number;
    totalBaseLC224?: number;
    totalPisDevidoLC224?: number;
    totalCofinsDevidaLC224?: number;
    totalDevidoLC224?: number;
  };
  servicoDetalhes?: NFSeServicoData;
  protNFe?: {
    nProt: string;
    dhRecbto: string;
    cStat: string;
    xMotivo: string;
    digVal?: string;
  };
  items: NFeItem[];
}

export interface SimplesNacionalConfig {
  rbt12: number;
  fs12: number;
  receitaComercioNormal: number;
  receitaComercioMonofasico: number;
  receitaComercioST: number;
  receitaIndustria: number;
  receitaServicoAnexoIII: number;
  receitaServicoAnexoIV: number;
  receitaServicoAnexoV: number;
  receitaServicoIssRetido: number;
  sujeitoFatorR: boolean;
}

export interface FatorRResult {
  fatorR: number;
  fatorRPercent: number;
  atingeFatorR: boolean;
  diferencaParaAtingir28: number;
  economiaEstimadaAnual: number;
}

export interface ReparticaoTributos {
  irpj: number;
  csll: number;
  cofins: number;
  pis: number;
  cpp: number;
  icms: number;
  ipi: number;
  iss: number;
}

export interface FaixaSimples {
  faixa: number;
  limiteMin: number;
  limiteMax: number;
  aliquotaNominal: number;
  parcelaADeduzir: number;
  reparticao: ReparticaoTributos;
}

export interface AliquotaEfetivaResult {
  faixa: number;
  aliquotaNominal: number;
  parcelaADeduzir: number;
  aliquotaEfetiva: number;
  reparticao: ReparticaoTributos;
}

export interface ApuracaoAtividadeSimples {
  nomeAtividade: string;
  anexo: AnexoSimples;
  receitaBruta: number;
  faixa: number;
  aliquotaNominal: number;
  parcelaADeduzir: number;
  aliquotaEfetiva: number;
  valorSemSegregacao: number;
  valorDevidoAtividade: number;
  economiaAtividade: number;
  abatimentos: {
    pisCofinsMonofasico: number;
    icmsSubstituicaoTributaria: number;
    issRetido: number;
  };
  tributos: ReparticaoTributos;
}

export interface PassoPgdasD {
  titulo: string;
  campo: string;
  valor: number;
  instrucao: string;
}

export interface ApuracaoSimplesCompleta {
  rbt12: number;
  fs12: number;
  fatorR: FatorRResult;
  faturamentoTotalMes: number;
  faturamentoProdutos: number;
  faturamentoMonofasico: number;
  faturamentoSubstituicaoTributaria: number;
  faturamentoServicos: number;
  dasSemSegregacoes: number;
  dasTotalDevido: number;
  economiaTotalPeriodo: number;
  economiaAnualProjetada: number;
  potencialRecuperacao5Anos: number;
  atividades: ApuracaoAtividadeSimples[];
  totaisPorTributo: ReparticaoTributos;
  passoAPassoPgdas: PassoPgdasD[];
}

export interface SefazValidationResult {
  chave: string;
  isChaveValida: boolean;
  isDvValido: boolean;
  uf: string;
  anoMes: string;
  cnpj: string;
  modelo: string;
  serie: string;
  numero: string;
  codigoNumerico: string;
  dvInformado: string;
  dvCalculado: string;
  motivoSefaz: string;
}
