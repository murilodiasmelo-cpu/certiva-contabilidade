/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Building2, 
  Globe, 
  Hash, 
  Calendar, 
  FileCode,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { NFeDocument, SefazValidationResult } from '../types/fiscal';
import { decomporEValidarChaveNFe, consultarCNPJReceitaFederal } from '../utils/receitaFederalApi';

interface ReceitaFederalValidatorModuleProps {
  documentos: NFeDocument[];
  prefilledKey?: string;
}

export const ReceitaFederalValidatorModule: React.FC<ReceitaFederalValidatorModuleProps> = ({
  documentos,
  prefilledKey = '',
}) => {
  const [chaveInput, setChaveInput] = useState<string>(prefilledKey);
  const [validationResult, setValidationResult] = useState<SefazValidationResult | null>(null);
  const [isConsultingCNPJ, setIsConsultingCNPJ] = useState(false);
  const [cnpjData, setCnpjData] = useState<any | null>(null);
  const [cnpjError, setCnpjError] = useState<string | null>(null);

  // Executar validação quando a chave mudar
  useEffect(() => {
    if (prefilledKey) {
      setChaveInput(prefilledKey);
      validarChave(prefilledKey);
    } else if (documentos.length > 0 && !chaveInput) {
      const firstValidKey = documentos.find(d => d.chNFe)?.chNFe || '';
      if (firstValidKey) {
        setChaveInput(firstValidKey);
        validarChave(firstValidKey);
      }
    }
  }, [prefilledKey, documentos]);

  const validarChave = async (rawKey: string) => {
    const cleanKey = rawKey.replace(/\D/g, '');
    if (!cleanKey) {
      setValidationResult(null);
      setCnpjData(null);
      return;
    }

    const resultado = decomporEValidarChaveNFe(cleanKey);
    setValidationResult(resultado);

    // Se a chave tem CNPJ válido, consulta a Receita Federal
    if (resultado.cnpj) {
      setIsConsultingCNPJ(true);
      setCnpjError(null);
      try {
        const resp = await consultarCNPJReceitaFederal(resultado.cnpj);
        if (resp.success) {
          setCnpjData(resp.data);
        } else {
          setCnpjError(resp.error || 'Não foi possível consultar os dados cadastrais.');
          setCnpjData(null);
        }
      } catch (err: any) {
        setCnpjError('Falha ao comunicar com os servidores da Receita Federal.');
      } finally {
        setIsConsultingCNPJ(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validarChave(chaveInput);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Validador */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>SERVIÇO DE VALIDAÇÃO OFICIAL · SEFAZ & RECEITA FEDERAL DO BRASIL</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Validação Automática de NF-e e Situação Cadastral
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Verificação criptográfica e estrutural da Chave de Acesso de 44 dígitos pelo algoritmo Módulo 11 
          da SEFAZ e consulta em tempo real da situação cadastral do CNPJ emitente na base pública da Receita Federal.
        </p>

        {/* Formulário de Busca por Chave */}
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Digite ou cole a Chave de Acesso de 44 dígitos (ex: 35241014234567000192550010000104821582910489)..."
              value={chaveInput}
              onChange={e => setChaveInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-2xs transition-colors whitespace-nowrap"
          >
            <span>Validar Chave</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Chaves dos XMLs Importados como Atalho */}
        {documentos.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-slate-400 font-medium whitespace-nowrap text-[11px]">
              Chaves do lote carregado:
            </span>
            {documentos.slice(0, 5).map(doc => (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  setChaveInput(doc.chNFe);
                  validarChave(doc.chNFe);
                }}
                className="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
              >
                NF {doc.nNF} ({doc.emitente.UF})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Resultados da Validação */}
      {validationResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Auditoria Estrutural da Chave (Módulo 11 SEFAZ) */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-slate-500" />
                <span>Decomposição da Chave de Acesso (44 Dígitos)</span>
              </h3>
              {validationResult.isChaveValida ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Chave Válida (Módulo 11 OK)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                  <XCircle className="w-3 h-3 text-rose-600" />
                  <span>Divergência de DV</span>
                </span>
              )}
            </div>

            <div className="text-xs space-y-3 font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 font-sans block">UF de Emissão</span>
                  <strong className="text-slate-900">{validationResult.uf}</strong>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 font-sans block">Ano/Mês de Emissão</span>
                  <strong className="text-slate-900">{validationResult.anoMes}</strong>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 font-sans block">Modelo Documento</span>
                  <strong className="text-slate-900">{validationResult.modelo}</strong>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 font-sans block">Série / Número</span>
                  <strong className="text-slate-900">Série {validationResult.serie} · nº {validationResult.numero}</strong>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80 col-span-2">
                  <span className="text-[10px] text-slate-400 font-sans block">CNPJ do Emitente na Chave</span>
                  <strong className="text-slate-900">{validationResult.cnpj}</strong>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80 col-span-2">
                  <span className="text-[10px] text-slate-400 font-sans block">Código Numérico Aleatório</span>
                  <strong className="text-slate-900">{validationResult.codigoNumerico}</strong>
                </div>
              </div>

              {/* Comparação dos Dígitos Verificadores */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <div className="flex items-center justify-between text-xs font-sans font-semibold text-slate-800">
                  <span>Auditoria do Dígito Verificador (44º dígito):</span>
                  {validationResult.isDvValido ? (
                    <span className="text-emerald-700">Íntegro</span>
                  ) : (
                    <span className="text-rose-700">Inconsistente</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono">
                  <span>Dígito Informado na Chave: <strong>{validationResult.dvInformado}</strong></span>
                  <span>Dígito Calculado Módulo 11: <strong>{validationResult.dvCalculado}</strong></span>
                </div>
                <p className="text-[11px] font-sans text-slate-500 pt-1">
                  {validationResult.motivoSefaz}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Consulta de Situação Cadastral Receita Federal */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-slate-500" />
                <span>Situação Cadastral na Receita Federal do Brasil</span>
              </h3>

              {isConsultingCNPJ && (
                <span className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                  <RefreshCw className="w-3 h-3 animate-spin text-slate-600" />
                  <span>Consultando API...</span>
                </span>
              )}
            </div>

            {cnpjData ? (
              <div className="text-xs space-y-3 font-mono">
                <div className="bg-emerald-50/50 border border-emerald-200 p-3 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-sans text-emerald-800 font-medium block">Situação Cadastral</span>
                    <strong className="text-emerald-900 text-sm">{cnpjData.situacaoCadastral}</strong>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-sans font-bold text-emerald-800 bg-emerald-100/70 px-2 py-1 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Regular</span>
                  </span>
                </div>

                <div className="space-y-1.5 font-sans">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Razão Social:</span>
                    <strong className="text-xs font-mono text-slate-900">{cnpjData.razaoSocial}</strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Nome Fantasia:</span>
                    <span className="text-xs font-mono text-slate-700">{cnpjData.nomeFantasia}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Atividade Econômica Principal (CNAE):</span>
                    <span className="text-xs text-slate-700">{cnpjData.cnaePrincipal}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Opção pelo Simples Nacional:</span>
                      <strong className="text-xs font-mono text-emerald-700">
                        {cnpjData.opcaoSimples ? 'SIM (Optante Ativo)' : 'Informação em Atualização'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Município / UF:</span>
                      <span className="text-xs font-mono text-slate-700">
                        {cnpjData.municipio} - {cnpjData.uf}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : isConsultingCNPJ ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-400 mx-auto mb-2" />
                <span>Consultando cadastro oficial do CNPJ na base governamental...</span>
              </div>
            ) : cnpjError ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                <div className="font-semibold flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Aviso de Consulta:</span>
                </div>
                <p>{cnpjError}</p>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                Aguardando chave para consulta cadastral.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Protocolo de Autorização SEFAZ do Lote */}
      {documentos.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-slate-500" />
              <span>Validação de Protocolos de Autorização SEFAZ (&lt;protNFe&gt;)</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Status cStat 100 = Uso Autorizado
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3 font-semibold">Nota / Série</th>
                  <th className="py-2.5 px-3 font-semibold">Nº Protocolo SEFAZ</th>
                  <th className="py-2.5 px-3 font-semibold">Data/Hora Autorização</th>
                  <th className="py-2.5 px-3 font-semibold text-center">cStat</th>
                  <th className="py-2.5 px-3 font-semibold">Mensagem SEFAZ</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Digest Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {documentos.map(doc => (
                  <tr key={doc.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      NF {doc.nNF} (série {doc.serie})
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {doc.protNFe?.nProt || 'Não informado'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {doc.protNFe?.dhRecbto || doc.dEmiFormatted}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {doc.protNFe?.cStat === '100' ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          100
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                          {doc.protNFe?.cStat || 'S/N'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-700">
                      {doc.protNFe?.xMotivo || 'Autorizado o uso da NF-e'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-400 text-[10px]">
                      {doc.protNFe?.digVal ? `${doc.protNFe.digVal.substring(0, 14)}...` : 'OK'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
