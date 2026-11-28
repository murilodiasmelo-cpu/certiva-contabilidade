/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Scale, 
  BookOpen, 
  Tag, 
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import { MONOFASICO_RULES, checkMonofasico } from '../utils/monofasicoDatabase';
import { analisarItemLC224 } from '../utils/lc224Database';

export const NcmConsultorModule: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [simuladorNcm, setSimuladorNcm] = useState('');

  const filteredRules = useMemo(() => {
    return MONOFASICO_RULES.filter(rule => {
      const term = searchTerm.toLowerCase().trim();
      const matchText = 
        !term ||
        rule.ncmPrefix.toLowerCase().includes(term) ||
        rule.description.toLowerCase().includes(term) ||
        rule.categoryLabel.toLowerCase().includes(term) ||
        rule.legalBasis.toLowerCase().includes(term);

      if (!matchText) return false;
      if (selectedCategory !== 'todas' && rule.category !== selectedCategory) return false;
      return true;
    });
  }, [searchTerm, selectedCategory]);

  const resultadoSimulacao = useMemo(() => {
    if (!simuladorNcm || simuladorNcm.replace(/\D/g, '').length < 4) return null;
    return checkMonofasico(simuladorNcm);
  }, [simuladorNcm]);

  const resultadoLC224 = useMemo(() => {
    if (!simuladorNcm || simuladorNcm.replace(/\D/g, '').length < 4) return null;
    return analisarItemLC224(simuladorNcm, 'MT', 'MT');
  }, [simuladorNcm]);

  return (
    <div className="space-y-6">
      {/* Header Informativo */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 mb-1">
          <BookOpen className="w-4 h-4" />
          <span>BASE NORMATIVA & TABELAS OFICIAIS DA RECEITA FEDERAL (EFD-CONTRIBUIÇÕES)</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Consultor de Legislação & Tabela NCM Monofásica
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Consulte o enquadramento de qualquer NCM na tributação concentrada/monofásica de PIS e COFINS 
          para o Simples Nacional, fundamentado nas Tabelas 4.3.10 e 4.3.11 do SPED da Receita Federal.
        </p>
      </div>

      {/* Caixa de Teste Rápido de NCM */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2">
          Teste Rápido de Qualquer Código NCM
        </h3>
        <p className="text-xs text-slate-300 mb-4 max-w-xl">
          Digite qualquer NCM com 4 ou 8 dígitos para verificar instantaneamente o benefício monofásico 
          e o enquadramento na nova <strong>Lei Complementar nº 224/2025 (PIS/COFINS - MT e Estados)</strong>.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input
            type="text"
            placeholder="Digite o NCM (ex: 3004.90.99, 3105.20.00, 3808.91.90, 1006.30.21)..."
            value={simuladorNcm}
            onChange={e => setSimuladorNcm(e.target.value)}
            className="flex-1 px-4 py-2.5 text-xs font-mono bg-slate-800/90 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {resultadoSimulacao && (
          <div className="mt-4 p-4 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-3">
            <div>
              <div className="flex items-center gap-2 font-bold mb-1">
                {resultadoSimulacao.isMonofasico ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>PRODUTO MONOFÁSICO · SEGREGAÇÃO OBRIGATÓRIA NO SIMPLES NACIONAL</span>
                  </span>
                ) : (
                  <span className="text-slate-300">
                    Tributação Normal de PIS/COFINS no Simples Nacional
                  </span>
                )}
              </div>
              <div className="text-slate-300 mt-1">
                <strong>Categoria:</strong> {resultadoSimulacao.categoryLabel}
              </div>
              <div className="text-slate-400 text-[11px] mt-0.5">
                <strong>Base Normativa:</strong> {resultadoSimulacao.legalBasis}
              </div>
              <div className="text-emerald-300 text-[11px] mt-1 font-mono">
                Orientação PGDAS-D: Revenda com desoneração/alíquota zero das alíquotas de PIS e COFINS.
              </div>
            </div>

            {/* Quadro da Lei Complementar nº 224/2025 */}
            {resultadoLC224 && (
              <div className="pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between font-bold mb-1">
                  <span className="text-amber-300 flex items-center gap-1.5">
                    <Scale className="w-4 h-4" />
                    <span>Enquadramento na Lei Complementar nº 224/2025 (PIS/COFINS):</span>
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-amber-200">
                    {resultadoLC224.entra ? `Alíquota Residual: ${resultadoLC224.aliquotaTotal}%` : 'Sem Débito Residual'}
                  </span>
                </div>
                <div className="text-slate-200 text-[11px] mt-1">
                  <strong>Status:</strong> {resultadoLC224.statusLabel}
                </div>
                <div className="text-slate-300 text-[11px] mt-0.5">
                  <strong>Impacto no Mato Grosso (MT):</strong> {resultadoLC224.impactoMT}
                </div>
                <div className="text-slate-400 text-[10px] mt-0.5">
                  <strong>Fundamentação:</strong> {resultadoLC224.baseLegal}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filtros e Tabela de Regras */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por NCM, descrição do item ou legislação..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-700"
          >
            <option value="todas">Todas as Categorias Legais</option>
            <option value="medicamentos_farmaceuticos">Medicamentos & Farmacêuticos</option>
            <option value="cosmeticos_perfumaria">Cosméticos & Higiene Pessoal</option>
            <option value="bebidas_frias">Bebidas Frias (Águas/Cervejas/Refrigerantes)</option>
            <option value="autodepecas_pneus">Autopeças & Pneumáticos</option>
            <option value="combustiveis_lubrificantes">Combustíveis & Gás</option>
            <option value="veiculos_maquinas">Veículos & Máquinas</option>
          </select>
        </div>
      </div>

      {/* Lista de Regras Monofásicas */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-4 font-semibold w-24">NCM / Prefixo</th>
                <th className="py-2.5 px-4 font-semibold">Grupo / Categoria</th>
                <th className="py-2.5 px-4 font-semibold">Descrição do Grupo de Mercadorias</th>
                <th className="py-2.5 px-4 font-semibold">Fundamento Legal Federal</th>
                <th className="py-2.5 px-4 font-semibold text-center">CST Venda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRules.map((rule, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                    {rule.ncmPrefix}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {rule.categoryLabel}
                  </td>
                  <td className="py-3 px-4 text-slate-700 max-w-md">
                    <div>{rule.description}</div>
                    {rule.observation && (
                      <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">
                        {rule.observation}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {rule.legalBasis}
                  </td>
                  <td className="py-3 px-4 text-center font-mono">
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      CST {rule.cstMonofasicoVenda.join('/')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
