export interface MunicipioIBGEResult {
  codigoIBGE: string;
  nome: string;
  uf: string;
  nomeUF: string;
  fonte: 'ibge_api' | 'ibge_cache' | 'ibge_tabela_local' | 'nao_encontrado';
  validadoIBGE: boolean;
}

const STORAGE_KEY = 'certiva_ibge_municipios_v1';

// Tabela local com capitais brasileiras e principais municípios (GO, DF, MT, MS e centros econômicos)
// para resposta imediata e contingência offline, complementada pela consulta pública à API do IBGE.
const MUNICIPIOS_IBGE_BASE: Record<string, { nome: string; uf: string }> = {
  // Capitais
  '1100205': { nome: 'Porto Velho', uf: 'RO' },
  '1200401': { nome: 'Rio Branco', uf: 'AC' },
  '1302603': { nome: 'Manaus', uf: 'AM' },
  '1400100': { nome: 'Boa Vista', uf: 'RR' },
  '1501402': { nome: 'Belém', uf: 'PA' },
  '1600303': { nome: 'Macapá', uf: 'AP' },
  '1721000': { nome: 'Palmas', uf: 'TO' },
  '2111300': { nome: 'São Luís', uf: 'MA' },
  '2211001': { nome: 'Teresina', uf: 'PI' },
  '2304400': { nome: 'Fortaleza', uf: 'CE' },
  '2408102': { nome: 'Natal', uf: 'RN' },
  '2507507': { nome: 'João Pessoa', uf: 'PB' },
  '2611606': { nome: 'Recife', uf: 'PE' },
  '2704302': { nome: 'Maceió', uf: 'AL' },
  '2800308': { nome: 'Aracaju', uf: 'SE' },
  '2927408': { nome: 'Salvador', uf: 'BA' },
  '3106200': { nome: 'Belo Horizonte', uf: 'MG' },
  '3205309': { nome: 'Vitória', uf: 'ES' },
  '3304557': { nome: 'Rio de Janeiro', uf: 'RJ' },
  '3550308': { nome: 'São Paulo', uf: 'SP' },
  '4106902': { nome: 'Curitiba', uf: 'PR' },
  '4205407': { nome: 'Florianópolis', uf: 'SC' },
  '4314902': { nome: 'Porto Alegre', uf: 'RS' },
  '5002704': { nome: 'Campo Grande', uf: 'MS' },
  '5103403': { nome: 'Cuiabá', uf: 'MT' },
  '5208707': { nome: 'Goiânia', uf: 'GO' },
  '5300108': { nome: 'Brasília', uf: 'DF' },

  // Goiás (principais polos e região metropolitana)
  '5201405': { nome: 'Aparecida de Goiânia', uf: 'GO' },
  '5201108': { nome: 'Anápolis', uf: 'GO' },
  '5218805': { nome: 'Rio Verde', uf: 'GO' },
  '5212501': { nome: 'Luziânia', uf: 'GO' },
  '5200258': { nome: 'Águas Lindas de Goiás', uf: 'GO' },
  '5221858': { nome: 'Valparaíso de Goiás', uf: 'GO' },
  '5219753': { nome: 'Senador Canedo', uf: 'GO' },
  '5221403': { nome: 'Trindade', uf: 'GO' },
  '5208004': { nome: 'Formosa', uf: 'GO' },
  '5211503': { nome: 'Itumbiara', uf: 'GO' },
  '5211909': { nome: 'Jataí', uf: 'GO' },
  '5215231': { nome: 'Novo Gama', uf: 'GO' },
  '5217609': { nome: 'Planaltina', uf: 'GO' },
  '5205109': { nome: 'Catalão', uf: 'GO' },
  '5204508': { nome: 'Caldas Novas', uf: 'GO' },
  '5208905': { nome: 'Goiás', uf: 'GO' },
  '5210000': { nome: 'Inhumas', uf: 'GO' },
  '5208608': { nome: 'Goianésia', uf: 'GO' },
  '5213103': { nome: 'Mineiros', uf: 'GO' },
  '5205497': { nome: 'Cidade Ocidental', uf: 'GO' },
  '5220454': { nome: 'Santo Antônio do Descoberto', uf: 'GO' },
  '5209200': { nome: 'Goianira', uf: 'GO' },
  '5201801': { nome: 'Aragoiânia', uf: 'GO' },
  '5209705': { nome: 'Hidrolândia', uf: 'GO' },
  '5214507': { nome: 'Nerópolis', uf: 'GO' },
  '5203500': { nome: 'Bela Vista de Goiás', uf: 'GO' },
  '5218508': { nome: 'Quirinópolis', uf: 'GO' },
  '5211404': { nome: 'Itaberaí', uf: 'GO' },
  '5206206': { nome: 'Cristalina', uf: 'GO' },
  '5218003': { nome: 'Porangatu', uf: 'GO' },
  '5221601': { nome: 'Uruaçu', uf: 'GO' },
  '5211206': { nome: 'Ipameri', uf: 'GO' },
  '5217302': { nome: 'Pirenópolis', uf: 'GO' },

  // Grandes centros nacionais frequentemente tomadores/prestadores
  '3509502': { nome: 'Campinas', uf: 'SP' },
  '3518800': { nome: 'Guarulhos', uf: 'SP' },
  '3547809': { nome: 'Santo André', uf: 'SP' },
  '3548708': { nome: 'São Bernardo do Campo', uf: 'SP' },
  '3534401': { nome: 'Osasco', uf: 'SP' },
  '3543402': { nome: 'Ribeirão Preto', uf: 'SP' },
  '3549904': { nome: 'São José dos Campos', uf: 'SP' },
  '3552205': { nome: 'Sorocaba', uf: 'SP' },
  '3505708': { nome: 'Barueri', uf: 'SP' },
  '3170206': { nome: 'Uberlândia', uf: 'MG' },
  '3118601': { nome: 'Contagem', uf: 'MG' },
  '3170107': { nome: 'Uberaba', uf: 'MG' },
  '3303302': { nome: 'Niterói', uf: 'RJ' },
  '3301702': { nome: 'Duque de Caxias', uf: 'RJ' },
  '4113700': { nome: 'Londrina', uf: 'PR' },
  '4115200': { nome: 'Maringá', uf: 'PR' },
  '4209102': { nome: 'Joinville', uf: 'SC' },
  '4202404': { nome: 'Blumenau', uf: 'SC' },
  '5107602': { nome: 'Rondonópolis', uf: 'MT' },
  '5107909': { nome: 'Sinop', uf: 'MT' },
  '5108402': { nome: 'Várzea Grande', uf: 'MT' },
  '5003702': { nome: 'Dourados', uf: 'MS' },
  '1702109': { nome: 'Araguaína', uf: 'TO' },
};

const memoryCache = new Map<string, MunicipioIBGEResult>();

function loadPersistentCache(): Record<string, MunicipioIBGEResult> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function savePersistentCache(codigo: string, entry: MunicipioIBGEResult): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadPersistentCache();
    current[codigo] = entry;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignora falha de quota do localStorage
  }
}

export function normalizarCodigoIBGE(codigo?: string | null): string {
  return (codigo || '').replace(/\D/g, '').trim();
}

export function normalizarNomeMunicipio(nome?: string | null): string {
  return (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getMunicipioIBGESync(codigoRaw?: string | null): MunicipioIBGEResult {
  const codigo = normalizarCodigoIBGE(codigoRaw);
  if (!codigo) {
    return {
      codigoIBGE: '',
      nome: 'Não informado no XML',
      uf: '',
      nomeUF: 'Não informado no XML',
      fonte: 'nao_encontrado',
      validadoIBGE: false,
    };
  }

  const inMem = memoryCache.get(codigo);
  if (inMem) return inMem;

  const persisted = loadPersistentCache()[codigo];
  if (persisted && persisted.validadoIBGE) {
    memoryCache.set(codigo, persisted);
    return persisted;
  }

  const localEntry = MUNICIPIOS_IBGE_BASE[codigo];
  if (localEntry) {
    const res: MunicipioIBGEResult = {
      codigoIBGE: codigo,
      nome: localEntry.nome,
      uf: localEntry.uf,
      nomeUF: `${localEntry.nome} - ${localEntry.uf}`,
      fonte: 'ibge_tabela_local',
      validadoIBGE: true,
    };
    memoryCache.set(codigo, res);
    return res;
  }

  return {
    codigoIBGE: codigo,
    nome: `Código IBGE ${codigo}`,
    uf: '',
    nomeUF: `Código IBGE ${codigo}`,
    fonte: 'nao_encontrado',
    validadoIBGE: false,
  };
}

function extrairUFDoObjetoIBGE(data: any): string {
  if (!data || typeof data !== 'object') return '';
  const ufMicro = data?.microrregiao?.mesorregiao?.UF?.sigla;
  if (typeof ufMicro === 'string' && ufMicro) return ufMicro;
  const ufMicroAcent = data?.['microrregião']?.['mesorregião']?.UF?.sigla;
  if (typeof ufMicroAcent === 'string' && ufMicroAcent) return ufMicroAcent;
  const ufImed = data?.['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;
  if (typeof ufImed === 'string' && ufImed) return ufImed;
  return '';
}

export async function consultarMunicipioIBGE(codigoRaw?: string | null): Promise<MunicipioIBGEResult> {
  const codigo = normalizarCodigoIBGE(codigoRaw);
  if (!codigo || codigo.length !== 7) {
    return getMunicipioIBGESync(codigo);
  }

  const cached = memoryCache.get(codigo);
  if (cached && cached.fonte === 'ibge_api') {
    return cached;
  }

  const persisted = loadPersistentCache()[codigo];
  if (persisted && persisted.fonte === 'ibge_api' && persisted.validadoIBGE) {
    const asCache: MunicipioIBGEResult = { ...persisted, fonte: 'ibge_cache' };
    memoryCache.set(codigo, asCache);
    return asCache;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const resp = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${encodeURIComponent(codigo)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (!resp.ok) {
      return getMunicipioIBGESync(codigo);
    }

    const rawData = await resp.json();
    const item = Array.isArray(rawData) ? rawData[0] : rawData;
    if (!item || !item.nome) {
      return getMunicipioIBGESync(codigo);
    }

    const uf = extrairUFDoObjetoIBGE(item);
    const result: MunicipioIBGEResult = {
      codigoIBGE: String(item.id || codigo),
      nome: String(item.nome),
      uf,
      nomeUF: uf ? `${item.nome} - ${uf}` : String(item.nome),
      fonte: 'ibge_api',
      validadoIBGE: true,
    };

    memoryCache.set(codigo, result);
    savePersistentCache(codigo, result);
    return result;
  } catch {
    clearTimeout(timer);
    return getMunicipioIBGESync(codigo);
  }
}

export async function consultarMunicipiosIBGELote(
  codigos: string[]
): Promise<Record<string, MunicipioIBGEResult>> {
  const unicos = Array.from(
    new Set(codigos.map(c => normalizarCodigoIBGE(c)).filter(c => c.length === 7))
  );

  const resultados: Record<string, MunicipioIBGEResult> = {};

  await Promise.all(
    unicos.map(async cod => {
      resultados[cod] = await consultarMunicipioIBGE(cod);
    })
  );

  return resultados;
}
