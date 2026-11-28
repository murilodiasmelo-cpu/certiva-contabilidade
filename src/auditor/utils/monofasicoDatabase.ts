import { MonofasicoCategory } from '../types/fiscal';

export interface MonofasicoRule {
  ncmPrefix: string;
  category: MonofasicoCategory;
  categoryLabel: string;
  description: string;
  legalBasis: string;
  cstMonofasicoVenda: string[];
  observation?: string;
}

export const MONOFASICO_RULES: MonofasicoRule[] = [
  // Medicamentos e Farmacêuticos (Lei 10.147/2000)
  {
    ncmPrefix: '3001',
    category: 'medicamentos_farmaceuticos',
    categoryLabel: 'Medicamentos & Farmacêuticos',
    description: 'Glândulas e outros órgãos para usos opoterápicos; extratos e substâncias terapêuticas',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "a" · Tabela 4.3.10 EFD-Contribuições',
    cstMonofasicoVenda: ['04'],
    observation: 'Revenda varejista/atacadista com alíquota zero de PIS/COFINS no Simples Nacional.',
  },
  {
    ncmPrefix: '3002',
    category: 'medicamentos_farmaceuticos',
    categoryLabel: 'Medicamentos & Farmacêuticos',
    description: 'Sangue humano, antissoros, vacinas e toxinas (exceto posições não relacionadas)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "a" · Tabela 4.3.10 EFD-Contribuições',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '3003',
    category: 'medicamentos_farmaceuticos',
    categoryLabel: 'Medicamentos & Farmacêuticos',
    description: 'Medicamentos constituídos por produtos misturados entre si, não dosados',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "a" · LC 123/2006, art. 18, § 4º-A',
    cstMonofasicoVenda: ['04'],
    observation: 'Segregação obrigatória para farmácias e drogarias no PGDAS-D.',
  },
  {
    ncmPrefix: '3004',
    category: 'medicamentos_farmaceuticos',
    categoryLabel: 'Medicamentos & Farmacêuticos',
    description: 'Medicamentos constituídos por produtos misturados ou não, apresentados em doses (varejo)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "a" · LC 123/2006, art. 18, § 4º-A',
    cstMonofasicoVenda: ['04'],
    observation: 'Principal NCM de farmácias e drogarias — reduz significativamente a carga do DAS.',
  },
  {
    ncmPrefix: '3006',
    category: 'medicamentos_farmaceuticos',
    categoryLabel: 'Medicamentos & Farmacêuticos',
    description: 'Preparações e artigos farmacêuticos (contraceptivos químicos, reagentes, etc.)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "a"',
    cstMonofasicoVenda: ['04'],
  },

  // Cosméticos, Perfumaria e Higiene Pessoal (Lei 10.147/2000)
  {
    ncmPrefix: '3303',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Perfumes e águas-de-colônia',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b" · Tabela 4.3.10 SPED',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '3304',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Produtos de beleza, maquiagem, protetores solares e cuidados com a pele',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
    observation: 'Inclui cremes hidratantes, batons, bases, protetores solares e esmaltes.',
  },
  {
    ncmPrefix: '3305',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Preparações capilares (xampus, condicionadores, tinturas e cremes para cabelo)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '3306',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Preparações para higiene bucal ou dentária (cremes dentais, fios dentais, enxaguantes)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '3307',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Desodorantes corporais, antiperspirantes e preparações para barbear',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '3401',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Sabões e sabonetes de toucador (posições 3401.11.90, 3401.20.10)',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '960321',
    category: 'cosmeticos_perfumaria',
    categoryLabel: 'Cosméticos & Higiene',
    description: 'Escovas de dentes, incluídas as escovas para dentaduras',
    legalBasis: 'Lei nº 10.147/2000, art. 1º, I, "b"',
    cstMonofasicoVenda: ['04'],
  },

  // Bebidas Frias (Lei 13.097/2015)
  {
    ncmPrefix: '2201',
    category: 'bebidas_frias',
    categoryLabel: 'Bebidas Frias',
    description: 'Águas minerais naturais, águas gaseificadas e gelo',
    legalBasis: 'Lei nº 13.097/2015, arts. 14 a 28 · Tabela 4.3.10 SPED',
    cstMonofasicoVenda: ['04'],
    observation: 'Varejistas (bares, restaurantes, mercados e conveniências) têm alíquota zero de PIS/COFINS.',
  },
  {
    ncmPrefix: '2202',
    category: 'bebidas_frias',
    categoryLabel: 'Bebidas Frias',
    description: 'Refrigerantes, refrescos, energéticos, isotônicos e chás prontos para beber',
    legalBasis: 'Lei nº 13.097/2015, arts. 14 a 28 · LC 123/2006, art. 18, § 4º-A',
    cstMonofasicoVenda: ['04'],
    observation: 'Alto impacto em bares, restaurantes, padarias, distribuidoras e supermercados.',
  },
  {
    ncmPrefix: '2203',
    category: 'bebidas_frias',
    categoryLabel: 'Bebidas Frias',
    description: 'Cervejas de malte e chopes (com ou sem álcool)',
    legalBasis: 'Lei nº 13.097/2015, arts. 14 a 28',
    cstMonofasicoVenda: ['04'],
    observation: 'Cervejas geralmente acumulam Monofásico (PIS/COFINS) + ICMS-ST (duplo benefício no DAS).',
  },

  // Autopeças e Pneumáticos (Lei 10.485/2002)
  {
    ncmPrefix: '4011',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Pneumáticos novos de borracha (automóveis, caminhões, ônibus, motos e tratores)',
    legalBasis: 'Lei nº 10.485/2002, art. 5º · Tabela 4.3.10 SPED',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '4013',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Câmaras-de-ar de borracha para veículos',
    legalBasis: 'Lei nº 10.485/2002, art. 5º',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '8409',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Partes reconhecíveis como exclusiva ou principalmente destinadas a motores automotivos',
    legalBasis: 'Lei nº 10.485/2002, art. 3º (Anexos I e II)',
    cstMonofasicoVenda: ['04'],
    observation: 'Aplicável a autopeças, retíficas e revendas de peças automotivas.',
  },
  {
    ncmPrefix: '842123',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Filtros de óleo ou de combustível para motores de ignição',
    legalBasis: 'Lei nº 10.485/2002, art. 3º (Anexo I)',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '850710',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Baterias e acumuladores elétricos de chumbo para arranque de motores',
    legalBasis: 'Lei nº 10.485/2002, art. 3º (Anexo I)',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '8708',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Partes e acessórios de veículos automóveis (freios, embreagens, amortecedores, rodas)',
    legalBasis: 'Lei nº 10.485/2002, art. 3º (Anexo I) · Tabela 4.3.10 SPED',
    cstMonofasicoVenda: ['04'],
    observation: 'Principal posição NCM de lojas de autopeças e oficinas revendedoras de peças.',
  },
  {
    ncmPrefix: '871410',
    category: 'autodepecas_pneus',
    categoryLabel: 'Autopeças & Pneumáticos',
    description: 'Partes e acessórios de motocicletas (moto-peças)',
    legalBasis: 'Lei nº 10.485/2002, art. 3º',
    cstMonofasicoVenda: ['04'],
  },

  // Combustíveis e Lubrificantes (Lei 9.718/1998 e Lei 11.116/2005)
  {
    ncmPrefix: '271012',
    category: 'combustiveis_lubrificantes',
    categoryLabel: 'Combustíveis & Lubrificantes',
    description: 'Gasolina automotiva e óleos leves de petróleo',
    legalBasis: 'Lei nº 9.718/1998, art. 4º · LC 192/2022',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '271019',
    category: 'combustiveis_lubrificantes',
    categoryLabel: 'Combustíveis & Lubrificantes',
    description: 'Óleo diesel, querosene e óleos combustíveis (atenção: lubrificantes seguem regra própria)',
    legalBasis: 'Lei nº 9.718/1998, art. 4º · Lei nº 11.116/2005',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '271119',
    category: 'combustiveis_lubrificantes',
    categoryLabel: 'Combustíveis & Lubrificantes',
    description: 'Gás Liquefeito de Petróleo (GLP — gás de cozinha em botijão P13/P45)',
    legalBasis: 'Lei nº 9.718/1998, art. 4º, III',
    cstMonofasicoVenda: ['04'],
    observation: 'Revendas de gás GLP possuem tributação monofásica de PIS/COFINS + ICMS-ST.',
  },
  {
    ncmPrefix: '220710',
    category: 'combustiveis_lubrificantes',
    categoryLabel: 'Combustíveis & Lubrificantes',
    description: 'Álcool etílico hidratado combustível (Etanol)',
    legalBasis: 'Lei nº 9.718/1998, art. 5º',
    cstMonofasicoVenda: ['04'],
  },

  // Veículos e Máquinas (Lei 10.485/2002)
  {
    ncmPrefix: '8429',
    category: 'veiculos_maquinas',
    categoryLabel: 'Veículos & Máquinas',
    description: 'Máquinas pesadas, escavadeiras, pás mecânicas e niveladoras',
    legalBasis: 'Lei nº 10.485/2002, art. 1º',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '8701',
    category: 'veiculos_maquinas',
    categoryLabel: 'Veículos & Máquinas',
    description: 'Tratores agrícolas e rodoviários',
    legalBasis: 'Lei nº 10.485/2002, art. 1º',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '8703',
    category: 'veiculos_maquinas',
    categoryLabel: 'Veículos & Máquinas',
    description: 'Automóveis de passageiros e veículos automóveis novos',
    legalBasis: 'Lei nº 10.485/2002, art. 1º',
    cstMonofasicoVenda: ['04'],
  },
  {
    ncmPrefix: '8711',
    category: 'veiculos_maquinas',
    categoryLabel: 'Veículos & Máquinas',
    description: 'Motocicletas e ciclomotores',
    legalBasis: 'Lei nº 10.485/2002, art. 1º',
    cstMonofasicoVenda: ['04'],
  },
];

export interface MonofasicoCheckResult {
  isMonofasico: boolean;
  category: MonofasicoCategory;
  categoryLabel: string;
  legalBasis: string;
  rule?: MonofasicoRule;
}

export function checkMonofasico(ncmRaw: string): MonofasicoCheckResult {
  const ncm = (ncmRaw || '').replace(/\D/g, '');
  if (!ncm || ncm.length < 4) {
    return {
      isMonofasico: false,
      category: 'normal',
      categoryLabel: 'Tributação Normal (Revenda Geral)',
      legalBasis: 'LC nº 123/2006 — Anexo I (sem segregação monofásica)',
    };
  }

  // Ordena por prefixo mais específico primeiro (ex: 6 dígitos antes de 4 dígitos)
  const orderedRules = [...MONOFASICO_RULES].sort(
    (a, b) => b.ncmPrefix.length - a.ncmPrefix.length
  );

  const matched = orderedRules.find(rule => ncm.startsWith(rule.ncmPrefix));

  if (matched) {
    return {
      isMonofasico: true,
      category: matched.category,
      categoryLabel: matched.categoryLabel,
      legalBasis: matched.legalBasis,
      rule: matched,
    };
  }

  return {
    isMonofasico: false,
    category: 'normal',
    categoryLabel: 'Tributação Normal (Revenda Geral)',
    legalBasis: 'LC nº 123/2006 — Anexo I (tributação padrão de PIS/COFINS)',
  };
}
