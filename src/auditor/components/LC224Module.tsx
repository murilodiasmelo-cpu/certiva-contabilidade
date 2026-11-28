/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Scale, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Info, 
  FileText, 
  MapPin, 
  Building2, 
  HelpCircle,
  TrendingUp,
  Percent,
  Wheat,
  ShieldCheck,
  Calculator
} from 'lucide-react';
import { LC224_DATABASE, LC224ProductRule, analisarItemLC224 } from '../utils/lc224Database';
import { formatarMoeda } from '../utils/simplesNacional';

export const LC224Module: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'entra' | 'nao_entra' | 'agro_mt'>('todos');
  const [selectedUf, setSelectedUf] = useState('MT');
  
  // Simulador rápido de NCM
  const [simNcm, setSimNcm] = useState('');
  const [simDesc, setSimDesc] = useState('');
  const [simUf, setSimUf] = useState('MT');

  // Calculadora de impacto financeiro (inicia zerada)
  const [calcValor, setCalcValor] = useState<string>('0');

  // Análise em tempo real do simulador
  const resultadoSim = useMemo(() => {
    if (!simNcm && !simDesc) return null;
    return analisarItemLC224(simNcm, simUf, simUf, simDesc);
  }, [simNcm, simDesc, simUf]);

  // Lista filtrada da tabela
  const regrasFiltradas = useMemo(() => {
    return LC224_DATABASE.filter(item => {
      const term = searchTerm.toLowerCase().trim();
      const matchText = 
        !term ||
        item.ncmPrefix.toLowerCase().includes(term) ||
        item.nome.toLowerCase().includes(term) ||
        item.categoriaLabel.toLowerCase().includes(term) ||
        item.motivoEnquadramento.toLowerCase().includes(term) ||
        item.impactoMatoGrosso.toLowerCase().includes(term);

      if (!matchText) return false;

      if (filterStatus === 'entra' && item.status !== 'entra') return false;
      if (filterStatus === 'nao_entra' && item.status !== 'nao_entra') return false;
      if (filterStatus === 'agro_mt' && item.categoria !== 'insumos_agro' && item.categoria !== 'commodities_exportacao') return false;

      return true;
    });
  }, [searchTerm, filterStatus]);

  // Cálculo de simulação de valor financeiro
  const valorNumerico = Math.max(0, parseFloat(calcValor.replace(/\./g, '').replace(',', '.')) || 0);
  const valorPisDevido = valorNumerico * 0.00165; // 0.165%
  const valorCofinsDevido = valorNumerico * 0.0076; // 0.76%
  const valorTotalDevido = valorPisDevido + valorCofinsDevido; // 0.925%

  const totalEntram = LC224_DATABASE.filter(i => i.status === 'entra').length;
  const totalNaoEntram = LC224_DATABASE.filter(i => i.status === 'nao_entra').length;

  return (
    <div className="space-y-6">
      {/* Banner de Apresentação e Enquadramento Legal */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md w-fit mb-1.5">
              <Scale className="w-4 h-4 text-amber-700" />
              <span>LEI COMPLEMENTAR Nº 224/2025 · VIGÊNCIA 1º DE ABRIL DE 2026</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Apuração de PIS/COFINS sob a LC nº 224/2025: Mato Grosso (MT) e Demais Estados
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              A <strong>LC nº 224/2025</strong> (regulamentada pelo Decreto Federal nº 12.808/2025 e IN RFB nº 2.307/2026) instituiu 
              o <strong>corte linear de 10%</strong> sobre os benefícios fiscais federais de PIS/Pasep e COFINS (alíquotas zero, isenções 
              e créditos presumidos). Veja abaixo com precisão jurídica e prática quais produtos entram e quais não entram na apuração, 
              com ênfase no Agronegócio do Mato Grosso e no cenário interestadual.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              Alíquota Residual: 0,925%
            </span>
          </div>
        </div>

        {/* 4 Cards de Parâmetros Normativos da LC 224/2025 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 space-y-1">
            <span className="font-bold text-amber-900 block flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-amber-700" />
              <span>Regime Não Cumulativo (Geral)</span>
            </span>
            <div className="text-lg font-mono font-black text-amber-950">
              0,925% <span className="text-[11px] font-normal text-amber-800">(10% da alíquota)</span>
            </div>
            <p className="text-[11px] text-amber-900/80">
              PIS: 0,165% · COFINS: 0,76%. Incide sobre produtos antes com Alíquota Zero (ex: adubos e defensivos).
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1">
            <span className="font-bold text-slate-800 block flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-slate-600" />
              <span>Regime Cumulativo (Presumido)</span>
            </span>
            <div className="text-lg font-mono font-black text-slate-900">
              0,365% <span className="text-[11px] font-normal text-slate-600">(10% de 3,65%)</span>
            </div>
            <p className="text-[11px] text-slate-600">
              PIS: 0,065% · COFINS: 0,30%. Aplicável a empresas no Lucro Presumido com benefícios afetados.
            </p>
          </div>

          <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 space-y-1">
            <span className="font-bold text-indigo-900 block flex items-center gap-1.5">
              <Wheat className="w-3.5 h-3.5 text-indigo-700" />
              <span>Impacto Agropecuário no MT</span>
            </span>
            <div className="text-lg font-mono font-black text-indigo-950">
              Crédito a 90%
            </div>
            <p className="text-[11px] text-indigo-900/80">
              Créditos presumidos de frigoríficos, soja e grãos sofrem redução de 10% no aproveitamento líquido.
            </p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5 space-y-1">
            <span className="font-bold text-emerald-900 block flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Exceções Blindadas</span>
            </span>
            <div className="text-lg font-mono font-black text-emerald-950">
              100% Isento
            </div>
            <p className="text-[11px] text-emerald-900/80">
              Cesta Básica Nacional, Exportações diretas de commodities, ZFM e Simples Nacional preservados.
            </p>
          </div>
        </div>
      </div>

      {/* Caixa de Teste & Consulta de NCM sob a LC 224/2025 */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
            Consultor de NCM: Entra ou Não Entra na LC 224/2025?
          </h2>
        </div>
        <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
          Informe o código NCM ou a descrição da mercadoria e selecione o Estado para checar 
          se o produto sofre o corte de 10% (passando a pagar 0,925% de PIS/COFINS) ou se é uma exceção garantida por lei.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 max-w-4xl">
          <div className="sm:col-span-4">
            <label className="block text-[11px] text-slate-300 font-semibold mb-1">
              Código NCM (ex: 3105.20.00, 3808.91.90, 1006.30.21, 1201.90.00):
            </label>
            <input
              type="text"
              placeholder="Digite NCM (ex: 3105 ou 3808)..."
              value={simNcm}
              onChange={e => setSimNcm(e.target.value)}
              className="w-full px-3.5 py-2 text-xs font-mono bg-slate-800/90 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="block text-[11px] text-slate-300 font-semibold mb-1">
              Descrição do Produto ou Termo de Busca (opcional):
            </label>
            <input
              type="text"
              placeholder="Ex: fertilizante, defensivo, arroz, soja exportação, semente..."
              value={simDesc}
              onChange={e => setSimDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-800/90 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] text-slate-300 font-semibold mb-1">
              Estado / UF em Análise:
            </label>
            <select
              value={simUf}
              onChange={e => setSimUf(e.target.value)}
              className="w-full px-3.5 py-2 text-xs font-bold bg-slate-800 border border-slate-700 rounded-lg text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="MT">MT - Mato Grosso (Foco Agronegócio)</option>
              <option value="GO">GO - Goiás</option>
              <option value="MS">MS - Mato Grosso do Sul</option>
              <option value="PR">PR - Paraná</option>
              <option value="SP">SP - São Paulo</option>
              <option value="RS">RS - Rio Grande do Sul</option>
              <option value="MG">MG - Minas Gerais</option>
              <option value="BA">BA - Bahia (Matopiba)</option>
              <option value="SC">SC - Santa Catarina</option>
            </select>
          </div>
        </div>

        {/* Resposta do Teste de NCM */}
        {resultadoSim && (
          <div className="mt-4 p-5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                {resultadoSim.entra ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-bold text-xs bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>ENTRA NA APURAÇÃO DE PIS/COFINS (LC 224/2025)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-bold text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>NÃO ENTRA NA APURAÇÃO (100% DESONERADO / EXCEÇÃO)</span>
                  </span>
                )}
              </div>

              <div className="font-mono text-xs">
                {resultadoSim.entra ? (
                  <span className="text-amber-300 font-bold bg-amber-950/80 px-2.5 py-1 rounded border border-amber-700/60">
                    Alíquota Efetiva: {resultadoSim.aliquotaTotal}% (PIS {resultadoSim.aliquotaPIS}% + COFINS {resultadoSim.aliquotaCOFINS}%)
                  </span>
                ) : (
                  <span className="text-emerald-300 font-bold bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-700/60">
                    Alíquota Efetiva: 0,00% (Sem Débito)
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <span className="text-slate-400 block text-[11px] font-semibold">Motivo e Enquadramento:</span>
                <p className="text-slate-200 leading-relaxed">{resultadoSim.motivo}</p>
                <div className="text-slate-400 text-[11px] pt-1">
                  <strong>Base Normativa:</strong> {resultadoSim.baseLegal}
                </div>
              </div>

              <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-lg border border-slate-700/70">
                <div>
                  <span className="text-amber-300 font-bold block text-[11px] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Impacto Específico no Estado ({simUf}):</span>
                  </span>
                  <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
                    {simUf === 'MT' ? resultadoSim.impactoMT : resultadoSim.impactoGeral}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                  <strong className="text-amber-200">Emissão da NF-e & SPED:</strong> {resultadoSim.orientacaoNFe}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Calculadora de Custo Tributário da LC 224/2025 */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Calculadora de Impacto Financeiro (Simulação de PIS/COFINS a Recolher - 0,925%)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Vigência: Abril de 2026
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Valor de Venda / Movimentação de Mercadorias (R$):
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">R$</span>
              <input
                type="number"
                step="1000"
                value={calcValor}
                onChange={e => setCalcValor(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-slate-900"
                placeholder="Ex: 500000"
              />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Simule o volume de adubos, fertilizantes ou defensivos comercializados.
            </span>
          </div>

          <div className="sm:col-span-7 grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">PIS Devido (0,165%)</span>
              <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                {formatarMoeda(valorPisDevido)}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">COFINS Devida (0,76%)</span>
              <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                {formatarMoeda(valorCofinsDevido)}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <span className="text-[10px] uppercase font-bold text-amber-800 block">Total PIS/COFINS (0,925%)</span>
              <div className="text-sm font-mono font-bold text-amber-900 mt-0.5">
                {formatarMoeda(valorTotalDevido)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabela Comparativa Geral: O QUE ENTRA vs O QUE NÃO ENTRA */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs space-y-3">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Tabela de Produtos Mapeados pela LC nº 224/2025
            </h3>
            <span className="text-[11px] text-slate-500">
              Base oficial: Decreto nº 12.808/2025, IN RFB nº 2.307/2026 e Lei nº 10.925/2004
            </span>
          </div>

          {/* Abas segmentadas */}
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setFilterStatus('todos')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterStatus === 'todos'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              Todos ({LC224_DATABASE.length})
            </button>

            <button
              onClick={() => setFilterStatus('entra')}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterStatus === 'entra'
                  ? 'bg-amber-700 text-white shadow-2xs'
                  : 'text-amber-800 hover:bg-amber-50'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Entram na Apuração ({totalEntram})</span>
            </button>

            <button
              onClick={() => setFilterStatus('nao_entra')}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterStatus === 'nao_entra'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Não Entram / Exceções ({totalNaoEntram})</span>
            </button>

            <button
              onClick={() => setFilterStatus('agro_mt')}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filterStatus === 'agro_mt'
                  ? 'bg-indigo-700 text-white shadow-2xs'
                  : 'text-indigo-800 hover:bg-indigo-50'
              }`}
            >
              <Wheat className="w-3.5 h-3.5" />
              <span>Agronegócio MT & Grãos</span>
            </button>
          </div>
        </div>

        {/* Barra de Busca rápida */}
        <div className="px-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por NCM, produto, agronegócio, insumo ou justificativa legal..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
            />
          </div>
        </div>

        {/* Tabela de Produtos */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-600">
                <th className="py-2.5 px-4 font-semibold w-1/4">Produto / NCM / Categoria</th>
                <th className="py-2.5 px-4 font-semibold text-center w-1/6">Status LC 224/2025</th>
                <th className="py-2.5 px-4 font-semibold text-center">Alíquota Efetiva</th>
                <th className="py-2.5 px-4 font-semibold w-1/4">Impacto Estratégico em Mato Grosso (MT)</th>
                <th className="py-2.5 px-4 font-semibold">Demais Estados & Base Legal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {regrasFiltradas.map(regra => (
                <tr key={regra.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 leading-snug">
                      {regra.nome}
                    </div>
                    <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-slate-500">
                      <span className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-bold">
                        NCM {regra.ncmPrefix}
                      </span>
                      <span>·</span>
                      <span className="text-slate-600 font-sans">{regra.categoriaLabel}</span>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {regra.status === 'entra' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-1 rounded-md">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                        <span>ENTRA (0,925%)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 px-2 py-1 rounded-md">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>NÃO ENTRA</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center font-mono">
                    {regra.status === 'entra' ? (
                      <div>
                        <strong className="text-amber-900 font-bold text-xs">{regra.aliquotaNaoCumulativo.total}%</strong>
                        <div className="text-[10px] text-slate-500">
                          PIS {regra.aliquotaNaoCumulativo.pis}% · COF {regra.aliquotaNaoCumulativo.cofins}%
                        </div>
                      </div>
                    ) : (
                      <div>
                        <strong className="text-emerald-700 font-bold text-xs">0,00%</strong>
                        <div className="text-[10px] text-slate-500">Desoneração Total</div>
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <p className="text-slate-800 text-[11px] leading-relaxed">
                      {regra.impactoMatoGrosso}
                    </p>
                  </td>

                  <td className="py-3 px-4 space-y-1">
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {regra.impactoOutrosEstados}
                    </p>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {regra.baseLegal}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orientações Práticas da Receita Federal: Emissão da NF-e e EFD-Contribuições */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-xs text-slate-700 space-y-3">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <FileText className="w-4 h-4 text-slate-600" />
          <span>Guia Operacional da Receita Federal para Faturamento & Contabilidade</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
            <strong className="text-slate-900 block font-semibold">1. Como emitir a NF-e para produtos que entram?</strong>
            <p className="leading-relaxed text-slate-600">
              Conforme as orientações oficiais do portal da Receita Federal (Perguntas & Respostas da LC 224/2025), 
              as notas fiscais eletrônicas de produtos antes com alíquota zero continuam sendo emitidas preferencialmente 
              com o <strong>CST 06</strong> (ou o código específico indicado pela NT da SEFAZ), cabendo o cálculo do PIS de 0,165% 
              e COFINS de 0,76% na escrituração fiscal e na apuração mensal da empresa.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
            <strong className="text-slate-900 block font-semibold">2. Como declarar na EFD-Contribuições (SPED)?</strong>
            <p className="leading-relaxed text-slate-600">
              Na apuração da contribuição nos <strong>Blocos M200/M210 (PIS) e M600/M610 (COFINS)</strong>, deve ser lançado 
              o ajuste de contribuição decorrente da aplicação do redutor da LC 224/2025, garantindo que o valor recolhido 
              reflita exatamente 10% da alíquota padrão, evitando autuações e recolhimentos incorretos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
