import { SefazValidationResult } from '../types/fiscal';

const UF_MAP: Record<string, string> = {
  '11': 'RO (Rondônia)',
  '12': 'AC (Acre)',
  '13': 'AM (Amazonas)',
  '14': 'RR (Roraima)',
  '15': 'PA (Pará)',
  '16': 'AP (Amapá)',
  '17': 'TO (Tocantins)',
  '21': 'MA (Maranhão)',
  '22': 'PI (Piauí)',
  '23': 'CE (Ceará)',
  '24': 'RN (Rio Grande do Norte)',
  '25': 'PB (Paraíba)',
  '26': 'PE (Pernambuco)',
  '27': 'AL (Alagoas)',
  '28': 'SE (Sergipe)',
  '29': 'BA (Bahia)',
  '31': 'MG (Minas Gerais)',
  '32': 'ES (Espírito Santo)',
  '33': 'RJ (Rio de Janeiro)',
  '35': 'SP (São Paulo)',
  '41': 'PR (Paraná)',
  '42': 'SC (Santa Catarina)',
  '43': 'RS (Rio Grande do Sul)',
  '50': 'MS (Mato Grosso do Sul)',
  '51': 'MT (Mato Grosso)',
  '52': 'GO (Goiás)',
  '53': 'DF (Distrito Federal)',
};

const MODELO_MAP: Record<string, string> = {
  '55': '55 — NF-e (Nota Fiscal Eletrônica)',
  '65': '65 — NFC-e (Nota Fiscal de Consumidor)',
  '57': '57 — CT-e (Conhecimento de Transporte)',
  '58': '58 — MDF-e (Manifesto Eletrônico)',
};

function calcularModulo11Sefaz(chave43: string): string {
  let soma = 0;
  let peso = 2;
  for (let i = chave43.length - 1; i >= 0; i--) {
    soma += parseInt(chave43[i], 10) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  const dv = resto === 0 || resto === 1 ? 0 : 11 - resto;
  return dv.toString();
}

function formatarCNPJ(cnpj: string): string {
  const d = cnpj.replace(/\D/g, '');
  if (d.length !== 14) return cnpj;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`;
}

export function decomporEValidarChaveNFe(chaveRaw: string): SefazValidationResult {
  const chave = (chaveRaw || '').replace(/\D/g, '');

  if (chave.length !== 44) {
    return {
      chave,
      isChaveValida: false,
      isDvValido: false,
      uf: 'Inválida',
      anoMes: '--/--',
      cnpj: chave.length === 14 ? formatarCNPJ(chave) : '',
      modelo: 'Desconhecido',
      serie: '--',
      numero: '--',
      codigoNumerico: '--',
      dvInformado: '-',
      dvCalculado: '-',
      motivoSefaz: `A Chave de Acesso deve conter exatamente 44 dígitos numéricos (informados: ${chave.length}).`,
    };
  }

  const cUF = chave.substring(0, 2);
  const aa = chave.substring(2, 4);
  const mm = chave.substring(4, 6);
  const cnpjRaw = chave.substring(6, 20);
  const mod = chave.substring(20, 22);
  const serie = parseInt(chave.substring(22, 25), 10).toString();
  const numero = parseInt(chave.substring(25, 34), 10).toString();
  const codigoNumerico = chave.substring(35, 43);
  const dvInformado = chave.substring(43, 44);
  const dvCalculado = calcularModulo11Sefaz(chave.substring(0, 43));

  const ufValida = Boolean(UF_MAP[cUF]);
  const mesNum = parseInt(mm, 10);
  const mesValido = mesNum >= 1 && mesNum <= 12;
  const isDvValido = dvInformado === dvCalculado;
  const isChaveValida = ufValida && mesValido && isDvValido;

  let motivoSefaz =
    'Estrutura íntegra e Dígito Verificador (44º dígito) compatível com o algoritmo oficial Módulo 11 da SEFAZ.';

  if (!isDvValido) {
    motivoSefaz = `Dígito verificador divergente: informado ${dvInformado}, esperado ${dvCalculado} pelo algoritmo Módulo 11.`;
  } else if (!ufValida) {
    motivoSefaz = `Código IBGE de UF (${cUF}) não corresponde a uma unidade federativa brasileira válida.`;
  } else if (!mesValido) {
    motivoSefaz = `Mês de emissão (${mm}) inválido na composição AAMM da chave.`;
  }

  return {
    chave,
    isChaveValida,
    isDvValido,
    uf: UF_MAP[cUF] || `Código ${cUF}`,
    anoMes: `${mm}/20${aa}`,
    cnpj: formatarCNPJ(cnpjRaw),
    modelo: MODELO_MAP[mod] || `Modelo ${mod}`,
    serie,
    numero,
    codigoNumerico,
    dvInformado,
    dvCalculado,
    motivoSefaz,
  };
}

export interface ConsultaCNPJResponse {
  success: boolean;
  data?: {
    cnpj: string;
    razaoSocial: string;
    nomeFantasia: string;
    situacaoCadastral: string;
    cnaePrincipal: string;
    opcaoSimples: boolean;
    municipio: string;
    uf: string;
  };
  error?: string;
}

export async function consultarCNPJReceitaFederal(
  cnpjRaw: string
): Promise<ConsultaCNPJResponse> {
  const cnpj = (cnpjRaw || '').replace(/\D/g, '');
  if (cnpj.length !== 14) {
    return {
      success: false,
      error: 'CNPJ inválido para consulta na Receita Federal.',
    };
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);

    const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `CNPJ ${formatarCNPJ(cnpj)} não localizado na base pública da Receita Federal.`,
        };
      }
      return {
        success: false,
        error: `Serviço de consulta pública indisponível no momento (HTTP ${response.status}).`,
      };
    }

    const json = await response.json();
    const cnaeCode = json.cnae_fiscal ? `${json.cnae_fiscal}` : '';
    const cnaeDesc = json.cnae_fiscal_descricao || 'Atividade não informada';

    return {
      success: true,
      data: {
        cnpj: formatarCNPJ(cnpj),
        razaoSocial: json.razao_social || 'Não informado',
        nomeFantasia: json.nome_fantasia || json.razao_social || 'Não informado',
        situacaoCadastral: json.descricao_situacao_cadastral || 'ATIVA',
        cnaePrincipal: cnaeCode ? `${cnaeCode} — ${cnaeDesc}` : cnaeDesc,
        opcaoSimples: Boolean(json.opcao_pelo_simples),
        municipio: json.municipio || 'Não informado',
        uf: json.uf || '',
      },
    };
  } catch {
    return {
      success: false,
      error:
        'Não foi possível concluir a consulta online de CNPJ agora (verifique sua conexão ou tente novamente em instantes).',
    };
  }
}
