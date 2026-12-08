import JSZip from 'jszip';
import { NFeDocument, NFeItem, NFSeServicoData } from '../types/fiscal';
import { checkMonofasico } from './monofasicoDatabase';
import { analisarItemLC224 } from './lc224Database';
import { auditarServicoNFSe } from './nfseAnexoDatabase';

const CFOPS_ICMS_ST = new Set([
  '5401', '5402', '5403', '5405',
  '6401', '6402', '6403', '6404', '6405',
  '1401', '1403', '2401', '2403',
]);

const CSOSNS_ICMS_ST = new Set(['201', '202', '203', '500']);
const CSTS_ICMS_ST = new Set(['10', '30', '60', '70']);

export const PROJECT_NFSE_PATHS: { fileName: string; url: string }[] = [
  {
    fileName: '14307607_NFSe_678.xml',
    url: '/assets/aistudio/14307607_NFSeNotaFiscaldeServi_osEletr_nica_678_718aa431_db165b59.xml',
  },
  {
    fileName: '14307607_NFSe_679.xml',
    url: '/assets/aistudio/14307607_NFSeNotaFiscaldeServi_osEletr_nica_679_379d6ff0_360421c6.xml',
  },
  {
    fileName: '14307607_NFSe_680.xml',
    url: '/assets/aistudio/14307607_NFSeNotaFiscaldeServi_osEletr_nica_680_d8f04a88_ea291a80.xml',
  },
  {
    fileName: '14307607_NFSe_681.xml',
    url: '/assets/aistudio/14307607_NFSeNotaFiscaldeServi_osEletr_nica_681_75d6d750_fbee30a0.xml',
  },
];

export function parseBrazilianNumber(raw: string | number | undefined | null): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  if (!raw) return 0;
  const cleaned = String(raw).trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
  if (!cleaned) return 0;

  // Se tiver vírgula e ponto (ex: 1.234,56)
  if (cleaned.includes(',') && cleaned.includes('.')) {
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    if (lastComma > lastDot) {
      return parseFloat(cleaned.replace(/\./g, '').replace(',', '.')) || 0;
    }
    return parseFloat(cleaned.replace(/,/g, '')) || 0;
  }

  if (cleaned.includes(',')) {
    return parseFloat(cleaned.replace(',', '.')) || 0;
  }

  return parseFloat(cleaned) || 0;
}

function repararAcentosCorrompidos(texto: string): string {
  if (!texto.includes('\uFFFD')) return texto;
  return texto
    .replace(/Goi\uFFFDnia/g, 'Goiânia')
    .replace(/veterin\uFFFDria/gi, m => (m[0] === 'V' ? 'Veterinária' : 'veterinária'))
    .replace(/Servi\uFFFDos/g, 'Serviços')
    .replace(/servi\uFFFDos/g, 'serviços')
    .replace(/assist\uFFFDncia/gi, 'assistência')
    .replace(/dom\uFFFDsticos/gi, 'domésticos')
    .replace(/In\uFFFDs/g, 'Inês')
    .replace(/DI\uFFFDRIA/g, 'DIÁRIA')
    .replace(/INTERNA\uFFFD\uFFFDO/g, 'INTERNAÇÃO')
    .replace(/INFUS\uFFFDO/g, 'INFUSÃO')
    .replace(/INALAT\uFFFDRIA/g, 'INALATÓRIA')
    .replace(/N\uFFFDO/g, 'NÃO')
    .replace(/CR\uFFFDDITO/g, 'CRÉDITO')
    .replace(/CIR\uFFFDRGIC/g, 'CIRÚRGIC')
    .replace(/MEDICAMENT\uFFFD/g, 'MEDICAMENTA')
    .replace(/APLICA\uFFFD\uFFFDO/g, 'APLICAÇÃO')
    .replace(/EXAME\uFFFDS/g, 'EXAMES')
    .replace(/\uFFFD/g, '');
}

export function decodeXMLBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) return '';

  let text = '';

  // Caso 1: BOM UTF-16LE verdadeiro (0xFF 0xFE)
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    text = new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  // Caso 2: BOM UTF-16BE verdadeiro (0xFE 0xFF)
  else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    text = new TextDecoder('utf-16be').decode(bytes.subarray(2));
  } else {
    // Verifica se há muitos bytes 0x00 (UTF-16LE sem BOM ou re-encodado como UTF-8)
    let nullCount = 0;
    const sampleLimit = Math.min(bytes.length, 200);
    for (let i = 0; i < sampleLimit; i++) {
      if (bytes[i] === 0x00) nullCount++;
    }

    if (nullCount > sampleLimit * 0.2) {
      // Decodifica UTF-8 e remove bytes nulos para suportar tanto UTF-16LE puro quanto re-encodado
      const utf8Raw = new TextDecoder('utf-8').decode(bytes);
      const stripped = utf8Raw.replace(/\u0000/g, '');
      text = repararAcentosCorrompidos(stripped);
    } else {
      const utf8 = new TextDecoder('utf-8').decode(bytes);
      if (utf8.includes('\uFFFD')) {
        text = new TextDecoder('iso-8859-1').decode(bytes);
      } else {
        text = utf8;
      }
    }
  }

  // Remove BOM UTF-8 (\uFEFF) e lixo antes do primeiro '<'
  return text.replace(/^\uFEFF/, '').replace(/^[^<]+/, '').trim();
}

function getTagText(parent: Element | Document | null, tagNames: string[]): string {
  if (!parent) return '';
  for (const tag of tagNames) {
    const byName = parent.getElementsByTagName(tag);
    if (byName && byName.length > 0 && byName[0].textContent != null) {
      const val = byName[0].textContent.trim();
      if (val) return val;
    }
    const byLocal = parent.getElementsByTagNameNS('*', tag);
    if (byLocal && byLocal.length > 0 && byLocal[0].textContent != null) {
      const val = byLocal[0].textContent.trim();
      if (val) return val;
    }
  }
  return '';
}

function getFirstElement(parent: Element | Document | null, tagNames: string[]): Element | null {
  if (!parent) return null;
  for (const tag of tagNames) {
    const els = parent.getElementsByTagName(tag);
    if (els && els.length > 0) return els[0];
    const nsEls = parent.getElementsByTagNameNS('*', tag);
    if (nsEls && nsEls.length > 0) return nsEls[0];
  }
  return null;
}

const NFSE_SPED_NS = 'http://www.sped.fazenda.gov.br/nfse';

function getDirectChildElement(parent: Element | null, localName: string): Element | null {
  if (!parent) return null;
  const target = localName.toLowerCase();
  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    const name = (child.localName || child.nodeName || '').split(':').pop()?.toLowerCase();
    if (name === target) return child;
  }
  return null;
}

function walkDirectPathText(startEl: Element | null, path: string[]): string {
  let curr: Element | null = startEl;
  for (const step of path) {
    curr = getDirectChildElement(curr, step);
    if (!curr) return '';
  }
  return curr ? (curr.textContent || '').trim() : '';
}

/**
 * Extrai o código IBGE do município onde o serviço foi efetivamente prestado.
 * Prioriza estritamente o padrão SPED Nacional:
 *   NS = {'n': 'http://www.sped.fazenda.gov.br/nfse'}
 *   /n:NFSe/n:infNFSe/n:DPS/n:infDPS/n:serv/n:locPrest/n:cLocPrestacao
 * Jamais recorre ao município do prestador (emit/cLocEmi) nem do tomador (toma).
 */
function extractCLocPrestacaoNFSe(
  xmlDoc: Document,
  infNFSe: Element | null,
  infDPS: Element | null,
  servEl: Element | null
): string {
  // 1. XPath oficial com namespace SPED NFS-e (suporta raiz <NFSe> ou envelope <CompNfse><NFSe>)
  if (typeof xmlDoc.evaluate === 'function' && typeof XPathResult !== 'undefined') {
    const nsResolver: XPathNSResolver = (prefix: string | null) =>
      prefix === 'n' ? NFSE_SPED_NS : null;
    const xpaths = [
      '/n:NFSe/n:infNFSe/n:DPS/n:infDPS/n:serv/n:locPrest/n:cLocPrestacao',
      '//n:NFSe/n:infNFSe/n:DPS/n:infDPS/n:serv/n:locPrest/n:cLocPrestacao',
    ];
    for (const xp of xpaths) {
      try {
        const res = xmlDoc.evaluate(xp, xmlDoc, nsResolver, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
        const text = res.singleNodeValue?.textContent?.trim();
        if (text) {
          const digits = text.replace(/\D/g, '');
          if (digits) return digits;
        }
      } catch {
        // Segue para caminhamento DOM estrito
      }
    }
  }

  // 2. Caminhamento estrito na árvore DOM: NFSe -> infNFSe -> DPS -> infDPS -> serv -> locPrest -> cLocPrestacao
  const rootNfse = getFirstElement(xmlDoc, ['NFSe', 'Nfse']);
  const fromFullHierarchy = walkDirectPathText(rootNfse, [
    'infNFSe',
    'DPS',
    'infDPS',
    'serv',
    'locPrest',
    'cLocPrestacao',
  ]);
  if (fromFullHierarchy) {
    const digits = fromFullHierarchy.replace(/\D/g, '');
    if (digits) return digits;
  }

  // 3. Caminhamento direto a partir de infNFSe / infDPS / serv -> locPrest -> cLocPrestacao
  const fromInfNFSe = walkDirectPathText(infNFSe, ['DPS', 'infDPS', 'serv', 'locPrest', 'cLocPrestacao']);
  if (fromInfNFSe) {
    const digits = fromInfNFSe.replace(/\D/g, '');
    if (digits) return digits;
  }

  const fromInfDPS = walkDirectPathText(infDPS, ['serv', 'locPrest', 'cLocPrestacao']);
  if (fromInfDPS) {
    const digits = fromInfDPS.replace(/\D/g, '');
    if (digits) return digits;
  }

  const fromServLocPrest = walkDirectPathText(servEl, ['locPrest', 'cLocPrestacao']);
  if (fromServLocPrest) {
    const digits = fromServLocPrest.replace(/\D/g, '');
    if (digits) return digits;
  }

  // 4. Fallback ABRASF estritamente dentro da tag <Servico> (nunca Prestador/Tomador)
  const localServTag = (servEl?.localName || servEl?.nodeName || '').split(':').pop()?.toLowerCase();
  if (servEl && localServTag === 'servico') {
    const abrasfMun = getTagText(servEl, ['MunicipioPrestacaoServico', 'CodigoMunicipio', 'MunicipioIncidencia']);
    const digits = abrasfMun.replace(/\D/g, '');
    if (digits) return digits;
  }

  return '';
}

function formatarDataBR(iso: string): string {
  if (!iso) return 'Não informada';
  const match = iso.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match;
    const hora = iso.match(/T(\d{2}:\d{2})/);
    return hora ? `${d}/${m}/${y} ${hora[1]}` : `${d}/${m}/${y}`;
  }
  return iso;
}

function formatarCNPJouCPF(doc: string): string {
  const d = (doc || '').replace(/\D/g, '');
  if (d.length === 14) {
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`;
  }
  if (d.length === 11) {
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
  }
  return doc || '';
}

function parseNFSeElement(xmlDoc: Document, fileName: string): NFeDocument {
  const infNFSe = getFirstElement(xmlDoc, ['infNFSe', 'InfNfse', 'Nfse', 'NFSe']) || xmlDoc.documentElement;
  const infDPS = getFirstElement(xmlDoc, ['infDPS', 'DPS']);

  const emitEl = getFirstElement(infNFSe, ['emit', 'PrestadorServico', 'Prestador']);
  const prestEl = getFirstElement(infDPS || infNFSe, ['prest', 'PrestadorServico', 'Prestador']);
  const tomaEl = getFirstElement(infDPS || infNFSe, ['toma', 'TomadorServico', 'Tomador']);
  const servEl = getFirstElement(infDPS || infNFSe, ['serv', 'Servico']);
  const valoresNFSeEl = getFirstElement(infNFSe, ['valores', 'ValoresNfse', 'Valores']);
  const valoresDPSEl = getFirstElement(infDPS, ['valores', 'Valores']);

  const nNF =
    getTagText(infNFSe, ['nNFSe', 'Numero', 'nDFSe']) ||
    getTagText(infDPS, ['nDPS']) ||
    'S/N';
  const serie = getTagText(infDPS || infNFSe, ['serie', 'Serie']) || 'NFS-e';
  const dhEmi =
    getTagText(infDPS || infNFSe, ['dhEmi', 'DataEmissao', 'dhProc', 'dCompet']) || '';
  const dCompet = getTagText(infDPS || infNFSe, ['dCompet', 'Competencia']) || dhEmi.slice(0, 10);

  const emitCNPJ =
    getTagText(emitEl, ['CNPJ', 'Cnpj']) || getTagText(prestEl, ['CNPJ', 'Cnpj']) || '';
  const emitNome =
    getTagText(emitEl, ['xNome', 'RazaoSocial']) ||
    getTagText(prestEl, ['xNome', 'RazaoSocial']) ||
    'Prestador de Serviços';
  const emitFant = getTagText(emitEl, ['xFant', 'NomeFantasia']) || '';
  const emitUF = getTagText(emitEl, ['UF', 'Uf']) || 'GO';
  const emitMun =
    getTagText(infNFSe, ['xLocEmi']) ||
    getTagText(emitEl, ['xMun']) ||
    '';

  const tomaDoc = getTagText(tomaEl, ['CNPJ', 'Cnpj', 'CPF', 'Cpf']);
  const tomaNome = getTagText(tomaEl, ['xNome', 'RazaoSocial']) || 'Tomador não identificado';

  const cTribNac = getTagText(servEl || infNFSe, ['cTribNac', 'CodigoTributacaoMunicipio']);
  const xTribNac = getTagText(infNFSe, ['xTribNac']) || getTagText(servEl, ['xTribNac']);
  const cTribMun = getTagText(servEl || infNFSe, ['cTribMun']);
  const xTribMun = getTagText(infNFSe, ['xTribMun']);
  const itemListaServico = getTagText(servEl || infNFSe, ['ItemListaServico', 'cTribNac']);
  const cNBS = getTagText(servEl || infNFSe, ['cNBS']);
  const xNBS = getTagText(infNFSe, ['xNBS']);
  const verAplic = getTagText(infNFSe, ['verAplic']) || getTagText(infDPS, ['verAplic']) || 'NFS-e XML';
  const discriminacao =
    getTagText(servEl || infNFSe, ['xDescServ', 'Discriminacao', 'discriminacao']) ||
    xTribNac ||
    'Prestação de Serviços';

  // Valores
  const vServRaw =
    getTagText(valoresDPSEl, ['vServ', 'ValorServicos']) ||
    getTagText(valoresNFSeEl, ['vLiq', 'vBC', 'ValorServicos', 'ValorLiquidoNfse']) ||
    getTagText(infNFSe, ['vServ', 'vLiq', 'ValorServicos']);
  const vServicos = parseBrazilianNumber(vServRaw);

  const vDeducoes = parseBrazilianNumber(
    getTagText(valoresDPSEl || valoresNFSeEl, ['vDeducoes', 'ValorDeducoes'])
  );
  const vDescIncond = parseBrazilianNumber(
    getTagText(valoresDPSEl || valoresNFSeEl, ['vDescIncond', 'DescontoIncondicionado'])
  );
  const vDescCond = parseBrazilianNumber(
    getTagText(valoresDPSEl || valoresNFSeEl, ['vDescCond', 'DescontoCondicionado'])
  );
  const vBC =
    parseBrazilianNumber(getTagText(valoresNFSeEl, ['vBC', 'BaseCalculo'])) ||
    Math.max(0, vServicos - vDeducoes - vDescIncond);

  // Alíquota ISS: nos XMLs ISSNET vem como "3.00" (= 3%), normalizamos para decimal 0.03
  const aliqRaw =
    getTagText(valoresNFSeEl, ['pAliqAplic', 'Aliquota']) ||
    getTagText(valoresDPSEl, ['pAliq', 'Aliquota']);
  let aliquotaISS = parseBrazilianNumber(aliqRaw);
  if (aliquotaISS > 1) {
    aliquotaISS = aliquotaISS / 100;
  }

  const vISS =
    parseBrazilianNumber(getTagText(valoresNFSeEl, ['vISSQN', 'ValorIss'])) ||
    vBC * aliquotaISS;

  const tpRetISSQN = getTagText(valoresDPSEl || infNFSe, ['tpRetISSQN', 'IssRetido']);
  // Padrão SPED Nacional: tpRetISSQN 1 = Não Retido, 2 = Retido pelo Tomador, 3 = Retido pelo Intermediário
  // Padrão ABRASF: IssRetido 1 = Sim, 2 = Não
  const isSpedNacional = Boolean(getFirstElement(xmlDoc, ['infDPS', 'infNFSe']));
  const issRetido = isSpedNacional
    ? tpRetISSQN === '2' || tpRetISSQN === '3'
    : tpRetISSQN === '1' || tpRetISSQN.toLowerCase() === 'true';

  const opSimpNac = getTagText(prestEl || infNFSe, ['opSimpNac', 'OptanteSimplesNacional']);
  const pTotTribSN = parseBrazilianNumber(getTagText(valoresDPSEl || infNFSe, ['pTotTribSN']));

  const auditoriaSimples = auditarServicoNFSe({
    cTribNac,
    xTribNac,
    itemListaServico,
    xTribMun,
    cNBS,
    xNBS,
    discriminacao,
    issRetido,
    aliquotaISS,
    pTotTribSN,
    opSimpNac,
    tomadorCNPJ: tomaDoc,
    tomadorNome: tomaNome,
  });

  const cLocPrestacao = extractCLocPrestacaoNFSe(xmlDoc, infNFSe, infDPS, servEl);
  const xLocPrestacaoXML = walkDirectPathText(infNFSe, ['xLocPrestacao']) || getTagText(infNFSe, ['xLocPrestacao']);
  const cLocIncid = walkDirectPathText(infNFSe, ['cLocIncid']) || getTagText(infNFSe, ['cLocIncid']);
  const xLocIncid = walkDirectPathText(infNFSe, ['xLocIncid']) || getTagText(infNFSe, ['xLocIncid']);

  const servicoDetalhes: NFSeServicoData = {
    discriminacao,
    vServicos,
    vDeducoes,
    vDescIncond,
    vDescCond,
    vBC,
    aliquotaISS,
    vISS,
    issRetido,
    anexoSugerido: auditoriaSimples.anexoComFatorR,
    cTribNac,
    xTribNac: xTribNac || auditoriaSimples.xTribNac,
    cTribMun,
    xTribMun,
    itemListaServico: auditoriaSimples.codigoLC116,
    cNBS,
    xNBS,
    verAplic,
    dCompet,
    cLocPrestacao: cLocPrestacao || undefined,
    xLocPrestacao: xLocPrestacaoXML || undefined,
    cLocIncid: cLocIncid || undefined,
    xLocIncid: xLocIncid || undefined,
    opSimpNac,
    pTotTribSN: pTotTribSN > 0 ? pTotTribSN : undefined,
    auditoriaSimples,
  };

  const idAttr = infNFSe.getAttribute('Id') || `NFSE-${emitCNPJ}-${nNF}-${fileName}`;
  const cStat = getTagText(infNFSe, ['cStat']) || '100';
  const dhProc = getTagText(infNFSe, ['dhProc']) || dhEmi;

  const serviceItem: NFeItem = {
    id: `${idAttr}-item-1`,
    nItem: 1,
    cProd: cTribNac || auditoriaSimples.codigoLC116,
    xProd: `[SERVIÇO] ${discriminacao.substring(0, 140)}`,
    NCM: cNBS || 'SERVICO',
    CFOP: '5933',
    uCom: 'SV',
    qCom: 1,
    vUnCom: vServicos,
    vProd: vServicos,
    vLiquido: vServicos,
    isMonofasico: false,
    isIcmsST: false,
    category: 'servico',
    categoryLabel: `Serviço (${auditoriaSimples.anexoResumoLabel})`,
    legalBasis: auditoriaSimples.baseLegal,
    hasAuditAlert: auditoriaSimples.alertas.length > 0,
    auditNotes: auditoriaSimples.alertas,
    entraLC224: false,
    statusLC224Label: 'Prestação de Serviços (Fora do escopo LC 224/2025)',
  };

  return {
    id: idAttr,
    fileName,
    tipoDocumento: 'servico',
    chNFe: idAttr,
    nNF,
    serie,
    mod: 'NFSE',
    dEmi: dhEmi,
    dEmiFormatted: formatarDataBR(dhEmi || dCompet),
    emitente: {
      CNPJ: formatarCNPJouCPF(emitCNPJ),
      xNome: emitNome,
      xFant: emitFant || undefined,
      UF: emitUF,
      xMun: emitMun || undefined,
    },
    destinatario: {
      CNPJorCPF: formatarCNPJouCPF(tomaDoc),
      xNome: tomaNome,
    },
    totais: {
      vProd: 0,
      vNF: vServicos,
      vISS,
      totalServicos: vServicos,
      totalMonofasico: 0,
      totalIcmsST: 0,
      totalValorIcmsSTRetido: 0,
      totalBaseLC224: 0,
      totalPisDevidoLC224: 0,
      totalCofinsDevidaLC224: 0,
      totalDevidoLC224: 0,
    },
    servicoDetalhes,
    protNFe: {
      nProt: idAttr.replace(/^NFS/, '').slice(0, 20) || `NFSE-${nNF}`,
      dhRecbto: formatarDataBR(dhProc),
      cStat,
      xMotivo: cStat === '100' ? 'NFS-e Autorizada (Prefeitura / Padrão Nacional)' : 'NFS-e Processada',
    },
    items: [serviceItem],
  };
}

function parseNFeElement(xmlDoc: Document, fileName: string): NFeDocument {
  const infNFe = getFirstElement(xmlDoc, ['infNFe']);
  if (!infNFe) {
    throw new Error('Estrutura XML não reconhecida como NF-e, NFC-e ou NFS-e.');
  }

  const ide = getFirstElement(infNFe, ['ide']);
  const emit = getFirstElement(infNFe, ['emit']);
  const dest = getFirstElement(infNFe, ['dest']);
  const total = getFirstElement(infNFe, ['total']);
  const protNFe = getFirstElement(xmlDoc, ['infProt', 'protNFe']);

  const idAttr = infNFe.getAttribute('Id') || '';
  const chNFe =
    getTagText(protNFe, ['chNFe']) ||
    idAttr.replace(/^NFe/i, '') ||
    `NFE-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const nNF = getTagText(ide, ['nNF']) || 'S/N';
  const serie = getTagText(ide, ['serie']) || '1';
  const mod = getTagText(ide, ['mod']) || '55';
  const dEmi = getTagText(ide, ['dhEmi', 'dEmi']);

  const ufEmit = getTagText(emit, ['UF']) || 'GO';
  const ufDest = getTagText(dest, ['UF']) || ufEmit;

  const detElements = Array.from(infNFe.getElementsByTagName('det'));
  const items: NFeItem[] = [];

  let totalMonofasico = 0;
  let totalIcmsST = 0;
  let totalValorIcmsSTRetido = 0;
  let totalBaseLC224 = 0;
  let totalPisDevidoLC224 = 0;
  let totalCofinsDevidaLC224 = 0;
  let totalDevidoLC224 = 0;

  detElements.forEach((det, idx) => {
    const prod = getFirstElement(det, ['prod']);
    const imposto = getFirstElement(det, ['imposto']);
    const icmsEl = getFirstElement(imposto, ['ICMS']);
    const pisEl = getFirstElement(imposto, ['PIS']);
    const cofinsEl = getFirstElement(imposto, ['COFINS']);

    const nItem = parseInt(det.getAttribute('nItem') || `${idx + 1}`, 10);
    const cProd = getTagText(prod, ['cProd']) || `${nItem}`;
    const cEAN = getTagText(prod, ['cEAN']);
    const xProd = getTagText(prod, ['xProd']) || 'Produto sem descrição';
    const NCM = getTagText(prod, ['NCM']).replace(/\D/g, '');
    const CFOP = getTagText(prod, ['CFOP']).replace(/\D/g, '');
    const uCom = getTagText(prod, ['uCom']) || 'UN';
    const qCom = parseBrazilianNumber(getTagText(prod, ['qCom'])) || 1;
    const vUnCom = parseBrazilianNumber(getTagText(prod, ['vUnCom']));
    const vProd = parseBrazilianNumber(getTagText(prod, ['vProd']));
    const vDesc = parseBrazilianNumber(getTagText(prod, ['vDesc']));
    const vOutro = parseBrazilianNumber(getTagText(prod, ['vOutro']));
    const vFrete = parseBrazilianNumber(getTagText(prod, ['vFrete']));
    const vLiquido = Math.max(0, vProd - vDesc + vOutro + vFrete);

    const csosn = getTagText(icmsEl, ['CSOSN']);
    const cstIcms = getTagText(icmsEl, ['CST']);
    const cstPis = getTagText(pisEl, ['CST']);
    const cstCofins = getTagText(cofinsEl, ['CST']);
    const vIcmsST = parseBrazilianNumber(getTagText(icmsEl, ['vICMSST']));
    const vIcmsSTRet = parseBrazilianNumber(getTagText(icmsEl, ['vICMSSTRet']));

    const monoCheck = checkMonofasico(NCM);
    const cfopST = CFOPS_ICMS_ST.has(CFOP);
    const isIcmsST =
      cfopST ||
      CSOSNS_ICMS_ST.has(csosn) ||
      CSTS_ICMS_ST.has(cstIcms) ||
      vIcmsST > 0 ||
      vIcmsSTRet > 0;

    const lc224 = analisarItemLC224(NCM, ufEmit, ufDest, xProd);

    const auditNotes: string[] = [];
    let hasAuditAlert = false;

    if (monoCheck.isMonofasico && cstPis && !['04', '06'].includes(cstPis)) {
      hasAuditAlert = true;
      auditNotes.push(
        `Produto monofásico (NCM ${NCM}) emitido com CST PIS/COFINS ${cstPis} em vez de CST 04. Recomenda-se segregar no PGDAS-D para evitar bitributação.`
      );
    }

    if (isIcmsST && !cfopST && CFOP === '5102') {
      hasAuditAlert = true;
      auditNotes.push(
        `Item possui indicador de ICMS-ST (CSOSN/CST ${csosn || cstIcms}), porém foi emitido com CFOP 5102 em vez de 5405.`
      );
    }

    if (monoCheck.isMonofasico) totalMonofasico += vLiquido;
    if (isIcmsST) {
      totalIcmsST += vLiquido;
      totalValorIcmsSTRetido += vIcmsST + vIcmsSTRet;
    }

    let valorBaseLC224 = 0;
    let valorPisLC224 = 0;
    let valorCofinsLC224 = 0;
    let valorTotalDevidoLC224 = 0;

    if (lc224.entra) {
      valorBaseLC224 = vLiquido;
      valorPisLC224 = vLiquido * (lc224.aliquotaPIS / 100);
      valorCofinsLC224 = vLiquido * (lc224.aliquotaCOFINS / 100);
      valorTotalDevidoLC224 = valorPisLC224 + valorCofinsLC224;

      totalBaseLC224 += valorBaseLC224;
      totalPisDevidoLC224 += valorPisLC224;
      totalCofinsDevidaLC224 += valorCofinsLC224;
      totalDevidoLC224 += valorTotalDevidoLC224;
    }

    items.push({
      id: `${chNFe}-item-${nItem}`,
      nItem,
      cProd,
      cEAN: cEAN || undefined,
      xProd,
      NCM,
      CFOP,
      uCom,
      qCom,
      vUnCom,
      vProd,
      vDesc,
      vLiquido,
      cstIcms: cstIcms || undefined,
      csosn: csosn || undefined,
      cstPis: cstPis || undefined,
      cstCofins: cstCofins || undefined,
      vIcmsST,
      vIcmsSTRet,
      isMonofasico: monoCheck.isMonofasico,
      isIcmsST,
      cfopST,
      legislacaoST: isIcmsST
        ? ufEmit === 'GO'
          ? 'LC 123/2006 Art. 18 § 4º-A · RCTE-GO Anexo VIII (Decreto 4.852/97)'
          : 'LC 123/2006 Art. 18 § 4º-A, inciso I (ICMS-ST)'
        : undefined,
      category: monoCheck.category,
      categoryLabel: monoCheck.categoryLabel,
      legalBasis: monoCheck.legalBasis,
      hasAuditAlert,
      auditNotes,
      entraLC224: lc224.entra,
      statusLC224Label: lc224.statusLabel,
      motivoLC224: lc224.motivo,
      impactoMT_LC224: lc224.impactoMT,
      valorBaseLC224,
      valorPisLC224,
      valorCofinsLC224,
      valorTotalDevidoLC224,
    });
  });

  const vProdTotal =
    parseBrazilianNumber(getTagText(total, ['vProd'])) ||
    items.reduce((acc, i) => acc + i.vProd, 0);
  const vNFTotal =
    parseBrazilianNumber(getTagText(total, ['vNF'])) ||
    items.reduce((acc, i) => acc + i.vLiquido, 0);

  return {
    id: chNFe,
    fileName,
    tipoDocumento: 'produto',
    chNFe,
    nNF,
    serie,
    mod,
    dEmi,
    dEmiFormatted: formatarDataBR(dEmi),
    emitente: {
      CNPJ: formatarCNPJouCPF(getTagText(emit, ['CNPJ', 'CPF'])),
      xNome: getTagText(emit, ['xNome']) || 'Emitente não identificado',
      xFant: getTagText(emit, ['xFant']) || undefined,
      UF: ufEmit,
      xMun: getTagText(emit, ['xMun']) || undefined,
    },
    destinatario: {
      CNPJorCPF: formatarCNPJouCPF(getTagText(dest, ['CNPJ', 'CPF'])),
      xNome: getTagText(dest, ['xNome']) || 'Consumidor Final',
      UF: ufDest,
    },
    totais: {
      vProd: vProdTotal,
      vNF: vNFTotal,
      totalMonofasico,
      totalIcmsST,
      totalValorIcmsSTRetido,
      totalBaseLC224,
      totalPisDevidoLC224,
      totalCofinsDevidaLC224,
      totalDevidoLC224,
    },
    protNFe: protNFe
      ? {
          nProt: getTagText(protNFe, ['nProt']) || 'Não informado',
          dhRecbto: formatarDataBR(getTagText(protNFe, ['dhRecbto'])),
          cStat: getTagText(protNFe, ['cStat']) || '100',
          xMotivo: getTagText(protNFe, ['xMotivo']) || 'Autorizado o uso da NF-e',
          digVal: getTagText(protNFe, ['digVal']) || undefined,
        }
      : undefined,
    items,
  };
}

export function parseNFeXML(xmlString: string, fileName: string): NFeDocument {
  const sanitized = repararAcentosCorrompidos(
    (xmlString || '').replace(/\u0000/g, '').replace(/^\uFEFF/, '').replace(/^[^<]+/, '').trim()
  );

  if (!sanitized || !sanitized.startsWith('<')) {
    throw new Error('Conteúdo XML vazio ou inválido.');
  }

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(sanitized, 'application/xml');

  const parserError = xmlDoc.getElementsByTagName('parsererror');
  if (parserError && parserError.length > 0) {
    throw new Error('XML malformado ou com caracteres inválidos.');
  }

  // Detecta NFS-e (Padrão Nacional SPED, ISSNET ou ABRASF)
  const isNFSe =
    Boolean(getFirstElement(xmlDoc, ['infNFSe', 'InfNfse', 'CompNfse', 'NFSe', 'Nfse', 'ConsultarNfseServicoPrestadoResposta'])) &&
    !getFirstElement(xmlDoc, ['infNFe']);

  if (isNFSe) {
    return parseNFSeElement(xmlDoc, fileName);
  }

  return parseNFeElement(xmlDoc, fileName);
}

export async function processarArquivosUpload(
  files: FileList | File[]
): Promise<{
  sucessos: NFeDocument[];
  erros: { fileName: string; erro: string }[];
}> {
  const sucessos: NFeDocument[] = [];
  const erros: { fileName: string; erro: string }[] = [];
  const fileArray = Array.from(files);

  for (const file of fileArray) {
    const lowerName = file.name.toLowerCase();

    try {
      if (lowerName.endsWith('.zip')) {
        const buffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(buffer);
        const xmlEntries = Object.values(zip.files).filter(
          entry => !entry.dir && entry.name.toLowerCase().endsWith('.xml')
        );

        if (xmlEntries.length === 0) {
          erros.push({
            fileName: file.name,
            erro: 'Nenhum arquivo .xml encontrado dentro do pacote .zip.',
          });
          continue;
        }

        for (const entry of xmlEntries) {
          try {
            const entryBuf = await entry.async('arraybuffer');
            const xmlStr = decodeXMLBuffer(entryBuf);
            const doc = parseNFeXML(xmlStr, entry.name);
            sucessos.push(doc);
          } catch (err: any) {
            erros.push({
              fileName: `${file.name} → ${entry.name}`,
              erro: err?.message || 'Erro ao interpretar XML dentro do ZIP.',
            });
          }
        }
      } else if (lowerName.endsWith('.xml')) {
        const buffer = await file.arrayBuffer();
        const xmlStr = decodeXMLBuffer(buffer);
        const doc = parseNFeXML(xmlStr, file.name);
        sucessos.push(doc);
      } else {
        erros.push({
          fileName: file.name,
          erro: 'Formato não suportado. Envie arquivos .xml ou .zip.',
        });
      }
    } catch (err: any) {
      erros.push({
        fileName: file.name,
        erro: err?.message || 'Falha ao ler o arquivo.',
      });
    }
  }

  return { sucessos, erros };
}

export async function carregarNFSeAnexadasNoProjeto(): Promise<NFeDocument[]> {
  const docs: NFeDocument[] = [];

  for (const item of PROJECT_NFSE_PATHS) {
    try {
      const response = await fetch(item.url);
      if (!response.ok) continue;
      const buffer = await response.arrayBuffer();
      const xmlStr = decodeXMLBuffer(buffer);
      const doc = parseNFeXML(xmlStr, item.fileName);
      docs.push(doc);
    } catch {
      // Ignora arquivo individual caso indisponível
    }
  }

  return docs;
}
