import { AnexoSimples, RegimeAnexoServico, ServicoAuditoriaSimples } from '../types/fiscal';

export interface RegraServicoSimples {
  id: string;
  codigoLC116: string;
  prefixosCTribNac: string[];
  cnaePrincipal: string;
  cnaeCodigoNumerico: string;
  cnaeDescricao: string;
  descricaoLC116: string;
  categoriaServico: string;
  regime: RegimeAnexoServico;
  sujeitoFatorR: boolean;
  anexoComFatorR: AnexoSimples;
  anexoSemFatorR: AnexoSimples;
  baseLegal: string;
  observacaoTecnica: string;
  palavrasChave: string[];
}

export const REGRAS_SERVICOS_SIMPLES: RegraServicoSimples[] = [
  {
    id: 'veterinaria_0501',
    codigoLC116: '05.01',
    prefixosCTribNac: ['050101', '0501', '05.01'],
    cnaePrincipal: '7500-1/00',
    cnaeCodigoNumerico: '7500100',
    cnaeDescricao: 'Atividades veterinárias',
    descricaoLC116: 'Medicina veterinária e zootecnia',
    categoriaServico: 'Saúde Animal / Veterinária',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso II e § 5º-J / § 5º-M (Fator R ≥ 28%)',
    observacaoTecnica:
      'Clínicas e hospitais veterinários tributam no Anexo III (alíquota inicial de 6,0%) quando a folha + pró-labore dos últimos 12 meses atinge 28% da RBT12; abaixo de 28%, migram para o Anexo V (inicial 15,5%).',
    palavrasChave: [
      'veterin',
      'animal',
      'pet',
      'interna',
      'hemograma',
      'anestesia',
      'caudectomia',
      'consulta veterin',
      'clinica veterin',
    ],
  },
  {
    id: 'medicina_0401',
    codigoLC116: '04.01',
    prefixosCTribNac: ['040101', '0401', '0402', '0403', '04.01'],
    cnaePrincipal: '8630-5/03',
    cnaeCodigoNumerico: '8630503',
    cnaeDescricao: 'Atividade médica ambulatorial restrita a consultas',
    descricaoLC116: 'Medicina e biomedicina',
    categoriaServico: 'Saúde Humana',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso I e § 5º-J (Fator R ≥ 28%)',
    observacaoTecnica:
      'Serviços médicos, odontológicos, fisioterapia, psicologia e nutrição enquadram-se no Fator R: com folha/pró-labore ≥ 28%, tributam no Anexo III; caso contrário, no Anexo V.',
    palavrasChave: ['medic', 'clinica', 'consulta', 'odonto', 'fisioterap', 'psicolog', 'biomedic', 'saude'],
  },
  {
    id: 'software_ti_0101',
    codigoLC116: '01.01',
    prefixosCTribNac: ['010101', '0101', '0103', '0104', '0105', '0106', '01.01'],
    cnaePrincipal: '6201-5/01',
    cnaeCodigoNumerico: '6201501',
    cnaeDescricao: 'Desenvolvimento de programas de computador sob encomenda',
    descricaoLC116: 'Análise e desenvolvimento de sistemas / Licenciamento de software',
    categoriaServico: 'Tecnologia da Informação',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso V e § 5º-J (Fator R ≥ 28%)',
    observacaoTecnica:
      'Desenvolvimento de software, programação e consultoria de TI estão sujeitos ao Fator R. Suporte técnico puro (6209-1/00) pode se enquadrar diretamente no Anexo III.',
    palavrasChave: ['software', 'sistema', 'programacao', 'ti', 'desenvolvimento', 'aplicativo', 'saas', 'consultoria ti'],
  },
  {
    id: 'suporte_ti_0107',
    codigoLC116: '01.07',
    prefixosCTribNac: ['010701', '0107', '01.07'],
    cnaePrincipal: '6209-1/00',
    cnaeCodigoNumerico: '6209100',
    cnaeDescricao: 'Suporte técnico, manutenção e outros serviços em TI',
    descricaoLC116: 'Suporte técnico em informática, inclusive instalação, configuração e manutenção',
    categoriaServico: 'Tecnologia da Informação',
    regime: 'III_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'III',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-B, inciso IX',
    observacaoTecnica:
      'Serviços exclusivos de manutenção e suporte técnico em informática enquadram-se diretamente no Anexo III, independentemente do Fator R.',
    palavrasChave: ['suporte tecnico', 'manutencao informatica', 'instalacao rede', 'help desk'],
  },
  {
    id: 'contabilidade_1719',
    codigoLC116: '17.19',
    prefixosCTribNac: ['171901', '1719', '17.19'],
    cnaePrincipal: '6920-6/01',
    cnaeCodigoNumerico: '6920601',
    cnaeDescricao: 'Atividades de contabilidade',
    descricaoLC116: 'Contabilidade, inclusive serviços técnicos e auxiliares',
    categoriaServico: 'Contabilidade & Auditoria',
    regime: 'III_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'III',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-B, inciso XIV',
    observacaoTecnica:
      'Escritórios de contabilidade optantes pelo Simples Nacional tributam diretamente no Anexo III (com ISS fixo municipal quando previsto em lei local).',
    palavrasChave: ['contabil', 'escrituracao', 'balanco', 'honorarios contabeis', 'folha pagamento'],
  },
  {
    id: 'engenharia_0701',
    codigoLC116: '07.01',
    prefixosCTribNac: ['070101', '0701', '07.01'],
    cnaePrincipal: '7112-0/00',
    cnaeCodigoNumerico: '7112000',
    cnaeDescricao: 'Serviços de engenharia',
    descricaoLC116: 'Engenharia, agronomia, agrimensura, arquitetura, geologia e urbanismo',
    categoriaServico: 'Engenharia & Arquitetura',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso VI e § 5º-J (Fator R ≥ 28%)',
    observacaoTecnica:
      'Projetos de engenharia, laudos, agronomia e arquitetura entram no Fator R (Anexo III se folha ≥ 28%, Anexo V se < 28%). Execução de obras entra no Anexo IV.',
    palavrasChave: ['engenharia', 'arquitetura', 'projeto', 'laudo', 'art', 'agronomia', 'topografia'],
  },
  {
    id: 'obras_construcao_0702',
    codigoLC116: '07.02',
    prefixosCTribNac: ['070201', '0702', '0705', '07.02', '07.05'],
    cnaePrincipal: '4120-4/00',
    cnaeCodigoNumerico: '4120400',
    cnaeDescricao: 'Construção de edifícios e obras de engenharia civil',
    descricaoLC116: 'Execução, por administração, empreitada ou subempreitada, de obras de construção civil',
    categoriaServico: 'Construção Civil',
    regime: 'IV_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'IV',
    anexoSemFatorR: 'IV',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-C, inciso I',
    observacaoTecnica:
      'Tributado obrigatoriamente no Anexo IV (alíquota inicial 4,5%), com recolhimento da CPP (INSS Patronal 20%) à parte via DCTFWeb/DARF. Atenção à retenção de ISS no local da obra.',
    palavrasChave: ['obra', 'construcao', 'empreitada', 'reforma', 'edificacao', 'terraplanagem', 'concreto'],
  },
  {
    id: 'advocacia_1714',
    codigoLC116: '17.14',
    prefixosCTribNac: ['171401', '1714', '17.14'],
    cnaePrincipal: '6911-7/01',
    cnaeCodigoNumerico: '6911701',
    cnaeDescricao: 'Serviços advocatícios',
    descricaoLC116: 'Advocacia',
    categoriaServico: 'Serviços Jurídicos',
    regime: 'IV_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'IV',
    anexoSemFatorR: 'IV',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-C, inciso VII',
    observacaoTecnica:
      'Sociedades de advogados no Simples Nacional tributam exclusivamente no Anexo IV, devendo recolher INSS Patronal (CPP) fora da guia DAS.',
    palavrasChave: ['advocacia', 'juridico', 'honorarios advocaticios', 'parecer juridico', 'advogado'],
  },
  {
    id: 'limpeza_vigilancia_0710',
    codigoLC116: '07.10',
    prefixosCTribNac: ['071001', '0710', '1102', '07.10', '11.02'],
    cnaePrincipal: '8121-4/00',
    cnaeCodigoNumerico: '8121400',
    cnaeDescricao: 'Limpeza em prédios e em domicílios / Vigilância e segurança',
    descricaoLC116: 'Limpeza, manutenção e conservação de vias, imóveis, parques e vigilância',
    categoriaServico: 'Facilities & Vigilância',
    regime: 'IV_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'IV',
    anexoSemFatorR: 'IV',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-C, inciso VI',
    observacaoTecnica:
      'Serviços de vigilância, limpeza e conservação enquadram-se no Anexo IV (CPP recolhida fora do DAS) e frequentemente possuem retenção de ISS e INSS (11%).',
    palavrasChave: ['limpeza', 'conservacao', 'vigilancia', 'portaria', 'zeladoria', 'seguranca patrimonial'],
  },
  {
    id: 'manutencao_instalacao_1401',
    codigoLC116: '14.01',
    prefixosCTribNac: ['140101', '1401', '1402', '1406', '14.01'],
    cnaePrincipal: '3314-7/10',
    cnaeCodigoNumerico: '3314710',
    cnaeDescricao: 'Manutenção e reparação de máquinas, equipamentos e veículos',
    descricaoLC116: 'Lubrificação, limpeza, revisão, conserto, restauração e manutenção de bens',
    categoriaServico: 'Manutenção & Reparos',
    regime: 'III_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'III',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-B, inciso IX',
    observacaoTecnica:
      'Serviços de instalação, manutenção mecânica, elétrica e reparos em geral tributam diretamente no Anexo III sem exigência de Fator R.',
    palavrasChave: ['manutencao', 'conserto', 'reparo', 'instalacao', 'mecanica', 'oficina', 'assistencia tecnica'],
  },
  {
    id: 'consultoria_gestao_1701',
    codigoLC116: '17.01',
    prefixosCTribNac: ['170101', '1701', '1702', '1706', '17.01'],
    cnaePrincipal: '7020-4/00',
    cnaeCodigoNumerico: '7020400',
    cnaeDescricao: 'Atividades de consultoria em gestão empresarial',
    descricaoLC116: 'Assessoria ou consultoria de qualquer natureza / Publicidade e propaganda',
    categoriaServico: 'Consultoria & Marketing',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso XII e § 5º-J (Fator R ≥ 28%)',
    observacaoTecnica:
      'Consultoria empresarial, auditoria, publicidade e gestão dependem do Fator R ≥ 28% para tributar no Anexo III; abaixo disso, seguem no Anexo V.',
    palavrasChave: ['consultoria', 'assessoria', 'gestao', 'marketing', 'publicidade', 'propaganda', 'auditoria'],
  },
  {
    id: 'treinamento_ensino_0802',
    codigoLC116: '08.02',
    prefixosCTribNac: ['080201', '0802', '0801', '08.02'],
    cnaePrincipal: '8599-6/04',
    cnaeCodigoNumerico: '8599604',
    cnaeDescricao: 'Treinamento em desenvolvimento profissional e gerencial',
    descricaoLC116: 'Instrução, treinamento, orientação pedagógica e educacional',
    categoriaServico: 'Educação & Treinamentos',
    regime: 'III_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'III',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-B, inciso I',
    observacaoTecnica:
      'Cursos livres, treinamentos empresariais e ensino regular tributam diretamente no Anexo III (a partir de 6,0%).',
    palavrasChave: ['treinamento', 'curso', 'ensino', 'palestra', 'escola', 'educacao', 'capacitacao'],
  },
  {
    id: 'representacao_intermediacao_1005',
    codigoLC116: '10.05',
    prefixosCTribNac: ['100501', '1005', '1002', '1009', '10.05', '10.09'],
    cnaePrincipal: '4619-2/00',
    cnaeCodigoNumerico: '4619200',
    cnaeDescricao: 'Representantes comerciais e agentes do comércio',
    descricaoLC116: 'Agenciamento, corretagem ou intermediação de bens e representação comercial',
    categoriaServico: 'Representação Comercial',
    regime: 'III_FATOR_R',
    sujeitoFatorR: true,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'V',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-I, inciso VII e § 5º-J (Fator R ≥ 28%)',
    observacaoTecnica:
      'Representação comercial e intermediação de negócios estão sujeitas ao Fator R. Com pró-labore/folha ≥ 28%, a alíquota cai de 15,5% para 6,0% na 1ª faixa.',
    palavrasChave: ['representacao', 'comissao', 'corretagem', 'agenciamento', 'intermediacao'],
  },
];

export interface AuditServicoInput {
  cTribNac?: string;
  xTribNac?: string;
  itemListaServico?: string;
  xTribMun?: string;
  cNBS?: string;
  xNBS?: string;
  discriminacao?: string;
  issRetido?: boolean;
  aliquotaISS?: number;
  pTotTribSN?: number;
  opSimpNac?: string;
  tomadorCNPJ?: string;
  tomadorNome?: string;
}

function normalizarCodigo(cod?: string): string {
  return (cod || '').replace(/\D/g, '');
}

function formatarLC116(cTribNac?: string, itemLista?: string): string {
  if (itemLista && itemLista.includes('.')) return itemLista.trim();
  const digits = normalizarCodigo(cTribNac || itemLista);
  if (digits.length >= 4) {
    return `${digits.substring(0, 2)}.${digits.substring(2, 4)}`;
  }
  return itemLista || cTribNac || '17.01';
}

export function auditarServicoNFSe(input: AuditServicoInput): ServicoAuditoriaSimples {
  const codNorm = normalizarCodigo(input.cTribNac || input.itemListaServico);
  const lc116 = formatarLC116(input.cTribNac, input.itemListaServico);
  const textoCombinado = [
    input.xTribNac,
    input.xTribMun,
    input.xNBS,
    input.discriminacao,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // 1. Tentativa por cTribNac / LC 116 exato ou prefixo
  let regra: RegraServicoSimples | undefined = REGRAS_SERVICOS_SIMPLES.find(r =>
    r.prefixosCTribNac.some(pref => {
      const pNorm = normalizarCodigo(pref);
      return pNorm.length >= 4 && codNorm.startsWith(pNorm);
    })
  );

  // 2. Tentativa por código LC 116 formatado (XX.XX)
  if (!regra && lc116) {
    regra = REGRAS_SERVICOS_SIMPLES.find(r => r.codigoLC116 === lc116);
  }

  // 3. Tentativa por palavras-chave na descrição / xTribNac / xNBS
  if (!regra && textoCombinado) {
    regra = REGRAS_SERVICOS_SIMPLES.find(r =>
      r.palavrasChave.some(kw => textoCombinado.includes(kw))
    );
  }

  // Fallback seguro (Anexo III Direto para serviços gerais)
  const regraAplicada: RegraServicoSimples = regra || {
    id: 'geral_anexo_iii',
    codigoLC116: lc116,
    prefixosCTribNac: codNorm ? [codNorm] : [],
    cnaePrincipal: '8219-9/99',
    cnaeCodigoNumerico: '8219999',
    cnaeDescricao: 'Prestação de serviços administrativos e de apoio',
    descricaoLC116: input.xTribNac || input.xTribMun || 'Prestação de serviços gerais',
    categoriaServico: 'Serviços Gerais',
    regime: 'III_DIRETO',
    sujeitoFatorR: false,
    anexoComFatorR: 'III',
    anexoSemFatorR: 'III',
    baseLegal: 'LC nº 123/2006, art. 18, § 5º-B (Regra Geral Anexo III)',
    observacaoTecnica:
      'Enquadramento padrão no Anexo III. Recomenda-se validar o CNAE constante no Cartão CNPJ do prestador.',
    palavrasChave: [],
  };

  const alertas: string[] = [];

  if (regraAplicada.sujeitoFatorR) {
    alertas.push(
      `Atividade sujeita ao Fator R (${regraAplicada.cnaePrincipal} — ${regraAplicada.cnaeDescricao}): confirme se Folha + Pró-labore dos últimos 12 meses atingem ≥ 28% da RBT12 para garantir tributação pelo Anexo III em vez do Anexo V.`
    );
  }

  if (regraAplicada.regime === 'IV_DIRETO') {
    alertas.push(
      'Serviço enquadrado no Anexo IV: a Contribuição Patronal Previdenciária (CPP 20%) não está inclusa no DAS e deve ser recolhida à parte na DCTFWeb.'
    );
  }

  if (input.issRetido) {
    alertas.push(
      'ISS marcado como Retido na Fonte pelo tomador: segregar esta receita no PGDAS-D como "Com retenção de ISS" para evitar pagamento em duplicidade.'
    );
  } else if (input.aliquotaISS && input.aliquotaISS > 0 && input.opSimpNac === '3') {
    const aliqPct = (input.aliquotaISS * 100).toFixed(2);
    if (input.pTotTribSN && input.pTotTribSN > 0) {
      alertas.push(
        `NFS-e emitida por optante do Simples Nacional (opSimpNac=3) sem retenção de ISS (alíq. municipal informada ${aliqPct}% e carga SN ${input.pTotTribSN.toFixed(2)}%). O ISS será apurado automaticamente pela faixa da RBT12 dentro da guia DAS.`
      );
    }
  }

  const anexoResumoLabel = regraAplicada.sujeitoFatorR
    ? 'Anexo III (Fator R ≥ 28%) ou Anexo V'
    : regraAplicada.regime === 'IV_DIRETO'
    ? 'Anexo IV (CPP fora do DAS)'
    : 'Anexo III Direto';

  const diagnostico = regraAplicada.sujeitoFatorR
    ? `A tag de serviço do XML (${input.cTribNac || regraAplicada.codigoLC116} — ${
        input.xTribNac || regraAplicada.descricaoLC116
      }) correlaciona-se ao CNAE ${regraAplicada.cnaePrincipal} (${
        regraAplicada.cnaeDescricao
      }). Pela LC 123/2006, trata-se de atividade intelectual/técnica sujeita à regra do Fator R: alcançando 28% de folha/pró-labore sobre a RBT12, recolhe pelo Anexo III (a partir de 6,0%); abaixo de 28%, tributa pelo Anexo V (a partir de 15,5%).`
    : regraAplicada.regime === 'IV_DIRETO'
    ? `Serviço identificado como ${regraAplicada.cnaeDescricao} (CNAE ${regraAplicada.cnaePrincipal}, LC 116 item ${regraAplicada.codigoLC116}). Enquadra-se obrigatoriamente no Anexo IV do Simples Nacional, exigindo recolhimento da CPP (INSS patronal) fora do DAS.`
    : `Serviço identificado como ${regraAplicada.cnaeDescricao} (CNAE ${regraAplicada.cnaePrincipal}, LC 116 item ${regraAplicada.codigoLC116}). Tributação direta pelo Anexo III do Simples Nacional, sem dependência do cálculo do Fator R.`;

  const orientacaoPgdas = input.issRetido
    ? `Lançar em "Prestação de serviços ${
        regraAplicada.sujeitoFatorR
          ? 'sujeitos ao Fator R (Anexo III/V)'
          : `do Anexo ${regraAplicada.anexoComFatorR}`
      }, COM retenção/substituição tributária de ISS", selecionando o município de incidência.`
    : `Lançar em "Prestação de serviços ${
        regraAplicada.sujeitoFatorR
          ? 'sujeitos ao Fator R (Anexo III se FS12/RBT12 ≥ 28%, senão Anexo V)'
          : `do Anexo ${regraAplicada.anexoComFatorR}`
      }, SEM retenção/substituição tributária de ISS, devido ao próprio município do estabelecimento".`;

  return {
    codigoLC116: regraAplicada.codigoLC116,
    xTribNac: input.xTribNac || regraAplicada.descricaoLC116,
    cnaePrincipal: regraAplicada.cnaePrincipal,
    cnaeCodigoNumerico: regraAplicada.cnaeCodigoNumerico,
    cnaeDescricao: regraAplicada.cnaeDescricao,
    regime: regraAplicada.regime,
    sujeitoFatorR: regraAplicada.sujeitoFatorR,
    anexoComFatorR: regraAplicada.anexoComFatorR,
    anexoSemFatorR: regraAplicada.anexoSemFatorR,
    anexoResumoLabel,
    diagnostico,
    baseLegal: regraAplicada.baseLegal,
    orientacaoPgdas,
    alertas,
  };
}
