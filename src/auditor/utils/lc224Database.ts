export interface LC224ProductRule {
  id: string;
  ncmPrefix: string;
  nome: string;
  categoria: 'insumos_agro' | 'cesta_basica' | 'commodities_exportacao' | 'medicamentos_saude' | 'setores_beneficiados';
  categoriaLabel: string;
  status: 'entra' | 'nao_entra';
  aliquotaNaoCumulativo: {
    pis: number;
    cofins: number;
    total: number;
  };
  motivoEnquadramento: string;
  impactoMatoGrosso: string;
  impactoOutrosEstados: string;
  baseLegal: string;
  orientacaoNFe: string;
  palavrasChave: string[];
}

export const LC224_DATABASE: LC224ProductRule[] = [
  {
    id: 'lc224_fertilizantes',
    ncmPrefix: '3105',
    nome: 'Adubos e Fertilizantes Minerais ou Químicos (NPK, Ureia, MAP, KCl)',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Anteriormente contemplados com alíquota zero pela Lei nº 10.925/2004 (art. 1º, I). Com a LC nº 224/2025, sofrem redução linear de 10% no benefício fiscal, gerando incidência residual de 0,925% no regime não cumulativo.',
    impactoMatoGrosso:
      'Alto impacto no custo de produção de soja, milho e algodão em MT. Revendas de insumos e cooperativas no Lucro Real devem parametrizar o débito de 0,925% a partir de abril/2026.',
    impactoOutrosEstados:
      'Mesmo efeito em GO, MS, PR, BA e demais polos agrícolas nas operações internas e interestaduais de empresas no Lucro Real ou Presumido.',
    baseLegal: 'LC nº 224/2025 · Decreto nº 12.808/2025 · Lei nº 10.925/2004, art. 1º, I',
    orientacaoNFe:
      'Emitir NF-e mantendo CST 06 conforme orientações da RFB e lançar o débito residual de 0,165% (PIS) e 0,76% (COFINS) nos Blocos M200/M600 da EFD-Contribuições.',
    palavrasChave: ['adubo', 'fertilizante', 'npk', 'ureia', 'cloreto de potassio', 'map', 'fosfato'],
  },
  {
    id: 'lc224_ureia_nitrogenados',
    ncmPrefix: '3102',
    nome: 'Adubos Nitrogenados (Ureia Agrícola, Sulfato de Amônio)',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Benefício de alíquota zero da Lei nº 10.925/2004 alcançado pelo corte linear de 10% da LC nº 224/2025.',
    impactoMatoGrosso:
      'Impacta diretamente a adubação de cobertura do milho 2ª safra em MT; exige revisão de margem nas revendas agropecuárias.',
    impactoOutrosEstados:
      'Incidência uniforme de 0,925% (Lucro Real) ou 0,365% (Lucro Presumido) em todo o território nacional.',
    baseLegal: 'LC nº 224/2025 · IN RFB nº 2.307/2026 · Lei nº 10.925/2004',
    orientacaoNFe:
      'Manter CST 06 na NF-e e escriturar ajuste de contribuição na EFD-Contribuições (M210/M610).',
    palavrasChave: ['nitrogenado', 'ureia', 'sulfato de amonio', 'nitrato'],
  },
  {
    id: 'lc224_defensivos',
    ncmPrefix: '3808',
    nome: 'Defensivos Agrícolas (Herbicidas, Fungicidas, Inseticidas)',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Desoneração da Lei nº 10.925/2004, art. 1º, II reduzida em 10% pela LC nº 224/2025, passando a exigir recolhimento de 0,925% sobre a receita bruta de venda no mercado interno.',
    impactoMatoGrosso:
      'Representa um dos maiores volumes financeiros do agronegócio mato-grossense. Distribuidoras e tradings devem revisar contratos de barter e precificação.',
    impactoOutrosEstados:
      'Afeta igualmente revendas de defensivos em GO, MS, PR, SP e Matopiba, exceto optantes pelo Simples Nacional.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, II · IN RFB nº 2.307/2026',
    orientacaoNFe:
      'Apurar 0,165% PIS + 0,76% COFINS na escrita fiscal mensal e verificar tomada de crédito pelo adquirente PJ no Lucro Real.',
    palavrasChave: ['defensivo', 'herbicida', 'fungicida', 'inseticida', 'glifosato', 'agrotoxico'],
  },
  {
    id: 'lc224_sementes',
    ncmPrefix: '1209',
    nome: 'Sementes e Mudas Destinadas à Semeadura',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Sementes certificadas com alíquota zero pela Lei nº 10.925/2004 entram na redução linear de 10% de incentivos fiscais.',
    impactoMatoGrosso:
      'Sementeiras de MT que operam no Lucro Real passam a apurar débito residual de 0,925% sobre vendas internas.',
    impactoOutrosEstados:
      'Aplicação nacional para vendas internas fora do Simples Nacional.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, III',
    orientacaoNFe:
      'Escriturar receita segregada na EFD-Contribuições aplicando 10% das alíquotas básicas.',
    palavrasChave: ['semente', 'muda', 'semeadura', 'cultivar'],
  },
  {
    id: 'lc224_corretivos_solo',
    ncmPrefix: '2521',
    nome: 'Calcário Agrícola e Corretivos de Solo',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Corretivos de solo de origem mineral com benefício da Lei nº 10.925/2004 sofrem reoneração de 10% sobre a desoneração anterior.',
    impactoMatoGrosso:
      'Mineradoras de calcário em MT devem adequar faturamento de contratos de entrega futura a partir de 01/04/2026.',
    impactoOutrosEstados:
      'Impacta igualmente fornecedores de calcário e gesso agrícola em GO, MG e PR.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, IV',
    orientacaoNFe:
      'Ajustar apuração de PIS/COFINS no SPED Contribuições com alíquota residual de 0,925%.',
    palavrasChave: ['calcario', 'corretivo', 'gesso agricola', 'dolomitico'],
  },
  {
    id: 'lc224_racoes_nutricao',
    ncmPrefix: '2309',
    nome: 'Preparações para Alimentação Animal (Rações, Suplementos e Sal Mineral)',
    categoria: 'insumos_agro',
    categoriaLabel: 'Insumos Agropecuários',
    status: 'entra',
    aliquotaNaoCumulativo: { pis: 0.165, cofins: 0.76, total: 0.925 },
    motivoEnquadramento:
      'Insumos destinados à nutrição animal com suspensão/alíquota zero sofrem impacto do corte de 10% sobre benefícios federais quando fora da cesta básica humana.',
    impactoMatoGrosso:
      'Aumenta marginalmente o custo de confinamentos bovinos e suinocultura em MT.',
    impactoOutrosEstados:
      'Relevante para pecuária de corte e leite em GO, MS, MG e Sul do país.',
    baseLegal: 'LC nº 224/2025 · Decreto nº 12.808/2025',
    orientacaoNFe:
      'Verificar se a operação ocorre sob suspensão ou alíquota zero e aplicar o redutor de 10% conforme IN RFB 2.307/2026.',
    palavrasChave: ['racao', 'suplemento animal', 'sal mineral', 'nutricao animal', 'farelo'],
  },
  {
    id: 'lc224_arroz_cesta',
    ncmPrefix: '1006',
    nome: 'Arroz (Cesta Básica Nacional de Alimentos)',
    categoria: 'cesta_basica',
    categoriaLabel: 'Cesta Básica Nacional',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Exceção constitucional e expressa na LC nº 224/2025: itens integrantes da Cesta Básica Nacional de Alimentos permanecem 100% preservados com alíquota zero.',
    impactoMatoGrosso:
      'Cerealistas e supermercados em MT mantêm desoneração integral (0,00%) sem aumento de carga tributária.',
    impactoOutrosEstados:
      'Alíquota zero preservada integralmente em todo o Brasil.',
    baseLegal: 'LC nº 224/2025 (Exceção Cesta Básica) · EC nº 132/2023',
    orientacaoNFe:
      'Emitir normalmente com CST 06 (Alíquota Zero) — sem qualquer ajuste de débito na EFD-Contribuições.',
    palavrasChave: ['arroz', 'cesta basica'],
  },
  {
    id: 'lc224_feijao_cesta',
    ncmPrefix: '0713',
    nome: 'Feijão Comum (Cesta Básica Nacional de Alimentos)',
    categoria: 'cesta_basica',
    categoriaLabel: 'Cesta Básica Nacional',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Produto essencial da Cesta Básica Nacional expressamente protegido contra o corte linear de benefícios fiscais.',
    impactoMatoGrosso:
      'Produtores e empacotadores de feijão em MT e GO mantêm alíquota zero integral.',
    impactoOutrosEstados:
      'Desoneração total de 100% garantida nacionalmente.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, V',
    orientacaoNFe:
      'Manter CST 06 na emissão de NF-e e escrituração sem débito de PIS/COFINS.',
    palavrasChave: ['feijao', 'leguminosa', 'cesta basica'],
  },
  {
    id: 'lc224_leite_cesta',
    ncmPrefix: '0401',
    nome: 'Leite Fluido e Derivados Essenciais da Cesta Básica',
    categoria: 'cesta_basica',
    categoriaLabel: 'Cesta Básica Nacional',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Alimento essencial protegido na Cesta Básica Nacional. Não sofre o redutor de 10% da LC nº 224/2025.',
    impactoMatoGrosso:
      'Laticínios em MT e GO mantêm alíquota zero nas vendas de leite fluido (atenção apenas a créditos presumidos de insumos que podem sofrer corte de 10%).',
    impactoOutrosEstados:
      'Isenção integral preservada na saída para consumo humano em todo o país.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, XI',
    orientacaoNFe:
      'Manter CST 06 para vendas no varejo e atacado; revisar créditos presumidos separadamente.',
    palavrasChave: ['leite', 'laticinio', 'cesta basica'],
  },
  {
    id: 'lc224_soja_exportacao',
    ncmPrefix: '1201',
    nome: 'Soja em Grãos (Exportação Direta / Fim Específico de Exportação)',
    categoria: 'commodities_exportacao',
    categoriaLabel: 'Commodities & Exportação',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Imunidade constitucional das receitas de exportação (CF/88, art. 149, § 2º, I). A LC nº 224/2025 não pode tributar exportações diretas nem remessas com fim específico de exportação.',
    impactoMatoGrosso:
      'Exportações diretas de soja de MT continuam 100% imunes (0,00%). Atenção apenas à redução de 10% sobre créditos presumidos em operações industriais internas de esmagamento.',
    impactoOutrosEstados:
      'Imunidade válida em todo território nacional para CFOPs de exportação (7.xxx e 5.501/6.501).',
    baseLegal: 'CF/88, art. 149, § 2º, I · LC nº 224/2025 (Imunidade Preservada)',
    orientacaoNFe:
      'Emitir com CST 08 (Operação sem Incidência) ou CST 09 conforme natureza da exportação.',
    palavrasChave: ['soja', 'exportacao', 'commodities', 'graos'],
  },
  {
    id: 'lc224_milho_exportacao',
    ncmPrefix: '1005',
    nome: 'Milho em Grãos (Exportação Direta e Operações Imunes)',
    categoria: 'commodities_exportacao',
    categoriaLabel: 'Commodities & Exportação',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Exportação direta de milho possui imunidade constitucional e não sofre incidência de PIS/COFINS pela LC nº 224/2025.',
    impactoMatoGrosso:
      'Principal produto de 2ª safra de MT preserva imunidade na exportação; vendas internas para indústrias de etanol/ração demandam verificação de suspensão/crédito presumido.',
    impactoOutrosEstados:
      'Mesmo tratamento tributário em GO, MS e PR.',
    baseLegal: 'CF/88, art. 149, § 2º, I · LC nº 224/2025',
    orientacaoNFe:
      'Usar CFOP de exportação (7.101/7.102/5.501/6.501) com CST 08.',
    palavrasChave: ['milho', 'grao', 'exportacao', 'safrinha'],
  },
  {
    id: 'lc224_carnes_cesta',
    ncmPrefix: '0201',
    nome: 'Carnes Bovinas, Suínas e Aves (Cesta Básica Nacional)',
    categoria: 'cesta_basica',
    categoriaLabel: 'Cesta Básica Nacional',
    status: 'nao_entra',
    aliquotaNaoCumulativo: { pis: 0, cofins: 0, total: 0 },
    motivoEnquadramento:
      'Proteínas animais integrantes da Cesta Básica Nacional mantêm alíquota zero nas vendas internas e imunidade na exportação.',
    impactoMatoGrosso:
      'Frigoríficos de MT mantêm saída com alíquota zero, mas devem monitorar o corte de 10% sobre créditos presumidos da Lei 12.058/2009.',
    impactoOutrosEstados:
      'Saída desonerada em todo o Brasil para varejo e atacado.',
    baseLegal: 'LC nº 224/2025 · Lei nº 10.925/2004, art. 1º, XIX',
    orientacaoNFe:
      'Emitir venda com CST 06; revisar apuração de crédito presumido na EFD-Contribuições.',
    palavrasChave: ['carne', 'bovina', 'suina', 'frango', 'frigorifico', 'cesta basica'],
  },
];

export interface AnaliseLC224Result {
  entra: boolean;
  statusLabel: string;
  aliquotaPIS: number;
  aliquotaCOFINS: number;
  aliquotaTotal: number;
  motivo: string;
  impactoMT: string;
  impactoGeral: string;
  baseLegal: string;
  orientacaoNFe: string;
  regra?: LC224ProductRule;
}

export function analisarItemLC224(
  ncmRaw: string,
  ufOrigem: string = 'MT',
  _ufDestino: string = 'MT',
  descricao: string = ''
): AnaliseLC224Result {
  const ncm = (ncmRaw || '').replace(/\D/g, '');
  const descLower = (descricao || '').toLowerCase();

  let matched = LC224_DATABASE.find(r => ncm.length >= 4 && ncm.startsWith(r.ncmPrefix));

  if (!matched && descLower) {
    matched = LC224_DATABASE.find(r =>
      r.palavrasChave.some(kw => descLower.includes(kw))
    );
  }

  if (matched) {
    const entra = matched.status === 'entra';
    return {
      entra,
      statusLabel: entra
        ? 'ENTRA na LC 224/2025 (Corte de 10% — Alíquota 0,925%)'
        : 'NÃO ENTRA na LC 224/2025 (Exceção Legal / 0,00%)',
      aliquotaPIS: matched.aliquotaNaoCumulativo.pis,
      aliquotaCOFINS: matched.aliquotaNaoCumulativo.cofins,
      aliquotaTotal: matched.aliquotaNaoCumulativo.total,
      motivo: matched.motivoEnquadramento,
      impactoMT: matched.impactoMatoGrosso,
      impactoGeral: matched.impactoOutrosEstados,
      baseLegal: matched.baseLegal,
      orientacaoNFe: matched.orientacaoNFe,
      regra: matched,
    };
  }

  return {
    entra: false,
    statusLabel: 'Fora do Escopo de Benefício Reduzido (Regra Geral / Simples Nacional)',
    aliquotaPIS: 0,
    aliquotaCOFINS: 0,
    aliquotaTotal: 0,
    motivo: `O NCM ${ncm || '(não informado)'} não consta na lista de produtos com benefício de alíquota zero atingidos pelo corte linear de 10% da LC nº 224/2025 (ou trata-se de mercadoria com tributação padrão/Simples Nacional).`,
    impactoMT: `Em ${ufOrigem || 'MT'}, empresas do Simples Nacional são expressamente preservadas pela LC nº 224/2025; no Lucro Real/Presumido, aplica-se a tributação ordinária já vigente para o NCM.`,
    impactoGeral:
      'Sem cobrança adicional residual da LC nº 224/2025. Mantém-se a tributação normal ou monofásica específica do produto.',
    baseLegal: 'LC nº 224/2025 · Decreto nº 12.808/2025',
    orientacaoNFe:
      'Manter a parametrização fiscal habitual de PIS/COFINS do item na NF-e e no PGDAS-D.',
  };
}
