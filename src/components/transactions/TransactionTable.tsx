import React, { useState, useMemo } from 'react';
import { Transaction } from '../../types';
import { Badge } from '../common/Badge';
import { CategoryBadge } from '../common/CategoryBadge';
import { formatCurrency, formatDate } from '../../utils';
import { Trash2, ShoppingBag, Pencil, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

type SortField = 'date' | 'price' | 'category' | 'description' | 'company';
type SortDirection = 'asc' | 'desc';

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading: boolean;
  onDeleteClick: (transaction: Transaction) => void;
  onEditClick: (transaction: Transaction) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  isLoading,
  onDeleteClick,
  onEditClick,
}) => {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const handleHeaderSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      // Padrão natural: 'desc' para preço (mais caras) e data (mais recentes), 'asc' para categoria, descrição e empresa
      setSortDirection(field === 'price' || field === 'date' ? 'desc' : 'asc');
    }
  };

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      if (sortField === 'price') {
        const diff = Number(b.price) - Number(a.price);
        if (diff !== 0) return sortDirection === 'desc' ? diff : -diff;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortField === 'category') {
        const catA = (a.category || 'Sem categoria').toLowerCase();
        const catB = (b.category || 'Sem categoria').toLowerCase();
        const cmp = catA.localeCompare(catB, 'pt-BR');
        if (cmp !== 0) return sortDirection === 'desc' ? -cmp : cmp;
        // Dentro da mesma categoria, ordena pelas mais caras primeiro
        return Number(b.price) - Number(a.price);
      }
      if (sortField === 'description') {
        const descA = (a.description || '').toLowerCase();
        const descB = (b.description || '').toLowerCase();
        const cmp = descA.localeCompare(descB, 'pt-BR');
        if (cmp !== 0) return sortDirection === 'desc' ? -cmp : cmp;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortField === 'company') {
        const compA = (a.company || '').toLowerCase();
        const compB = (b.company || '').toLowerCase();
        const cmp = compA.localeCompare(compB, 'pt-BR');
        if (cmp !== 0) return sortDirection === 'desc' ? -cmp : cmp;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      // Padrão: Data
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      const diff = dateB - dateA;
      return sortDirection === 'desc' ? diff : -diff;
    });
  }, [transactions, sortField, sortDirection]);

  const renderSortIcon = (field: SortField) => {
    if (sortField === field) {
      return sortDirection === 'desc' ? (
        <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
      );
    }
    return (
      <ArrowUpDown className="w-3.5 h-3.5 text-slate-600 group-hover/th:text-slate-400 transition-colors" />
    );
  };

  if (isLoading) {
    return (
      <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-3" />
        <p className="text-sm text-slate-400">Carregando transações...</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[300px] text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-800/60 flex items-center justify-center text-slate-500 mb-4">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h4 className="text-base font-semibold text-slate-200 mb-1">Nenhuma transação encontrada</h4>
        <p className="text-xs text-slate-400 max-w-sm">
          Não há transações cadastradas para este período ou grupo. Clique no botão "+" para adicionar sua primeira despesa!
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800/80 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
      {/* Barra superior de controle e ordenação rápida */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Transações
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="table-sort-select"
            className="text-xs text-slate-400 flex items-center gap-1.5 cursor-pointer select-none"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span>Ordenar por:</span>
          </label>
          <select
            id="table-sort-select"
            value={`${sortField}-${sortDirection}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split('-') as [SortField, SortDirection];
              setSortField(field);
              setSortDirection(dir);
            }}
            className="bg-slate-900 border border-slate-700/80 text-xs rounded-xl px-2.5 py-1 text-slate-200 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="date-desc">Data (Mais recentes)</option>
            <option value="date-asc">Data (Mais antigas)</option>
            <option value="price-desc">Preço (Mais caras)</option>
            <option value="price-asc">Preço (Mais baratas)</option>
            <option value="category-asc">Categoria (A - Z)</option>
            <option value="category-desc">Categoria (Z - A)</option>
            <option value="description-asc">Descrição (A - Z)</option>
            <option value="description-desc">Descrição (Z - A)</option>
            <option value="company-asc">Empresa (A - Z)</option>
            <option value="company-desc">Empresa (Z - A)</option>
          </select>
        </div>
      </div>

      {/* Visualização em Cards (Mobile e Tablet < 1024px) — zero scroll horizontal */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3 p-3 sm:p-4">
        {sortedTransactions.map((tx) => (
          <div
            key={tx.id}
            className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-slate-100 break-words leading-snug">
                  {tx.description}
                </p>
                {tx.company && (
                  <p className="text-xs text-slate-400 break-words mt-0.5">
                    {tx.company}
                  </p>
                )}
              </div>
              <span className="font-bold text-sm text-slate-100 whitespace-nowrap flex-shrink-0">
                {formatCurrency(tx.price)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge type={tx.type} />
              <CategoryBadge category={tx.category} />
              <span className="text-[11px] text-slate-400 bg-slate-900/80 border border-slate-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                {formatDate(tx.date)}
              </span>
              <span className="text-[11px] text-slate-400 bg-slate-900/80 border border-slate-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                {tx.currentInstallment ? `${tx.currentInstallment}/${tx.installments}` : `${tx.installments || 1}x`}
              </span>
            </div>

            <div className="flex items-center justify-end gap-1 pt-1 border-t border-slate-800/60">
              <button
                onClick={() => onEditClick(tx)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/40 rounded-lg transition-colors"
                title="Editar transação (descrição, empresa e categoria)"
                aria-label={`Editar transação ${tx.description}`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                onClick={() => onDeleteClick(tx)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                title="Excluir transação"
                aria-label={`Excluir transação ${tx.description}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Visualização em Tabela (Desktop ≥ 1024px) — compacta e sem scroll horizontal */}
      <div className="hidden lg:block">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {/* Descrição */}
              <th
                onClick={() => handleHeaderSort('description')}
                className="py-3 pl-4 pr-2.5 xl:pl-5 xl:pr-3 cursor-pointer select-none group/th hover:text-slate-200 transition-colors"
                aria-sort={
                  sortField === 'description'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                title="Clique para ordenar por Descrição"
              >
                <div className="flex items-center gap-1">
                  <span>Descrição</span>
                  {renderSortIcon('description')}
                </div>
              </th>

              {/* Empresa */}
              <th
                onClick={() => handleHeaderSort('company')}
                className="py-3 px-2.5 xl:px-3 cursor-pointer select-none group/th hover:text-slate-200 transition-colors"
                aria-sort={
                  sortField === 'company'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                title="Clique para ordenar por Empresa"
              >
                <div className="flex items-center gap-1">
                  <span>Empresa</span>
                  {renderSortIcon('company')}
                </div>
              </th>

              {/* Data */}
              <th
                onClick={() => handleHeaderSort('date')}
                className="py-3 px-2.5 xl:px-3 cursor-pointer select-none group/th hover:text-slate-200 transition-colors whitespace-nowrap"
                aria-sort={
                  sortField === 'date'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                title="Clique para ordenar por Data"
              >
                <div className="flex items-center gap-1">
                  <span>Data</span>
                  {renderSortIcon('date')}
                </div>
              </th>

              {/* Tipo */}
              <th className="py-3 px-2.5 xl:px-3 whitespace-nowrap">Tipo</th>

              {/* Categoria */}
              <th
                onClick={() => handleHeaderSort('category')}
                className="py-3 px-2.5 xl:px-3 cursor-pointer select-none group/th hover:text-slate-200 transition-colors whitespace-nowrap"
                aria-sort={
                  sortField === 'category'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                title="Clique para ordenar por Categoria"
              >
                <div className="flex items-center gap-1">
                  <span>Categoria</span>
                  {renderSortIcon('category')}
                </div>
              </th>

              {/* Parcelas */}
              <th className="py-3 px-2 text-center whitespace-nowrap">Parc.</th>

              {/* Preço */}
              <th
                onClick={() => handleHeaderSort('price')}
                className="py-3 px-2.5 xl:px-3 cursor-pointer select-none group/th hover:text-slate-200 transition-colors text-right whitespace-nowrap"
                aria-sort={
                  sortField === 'price'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                title="Clique para ordenar por Preço (Mais caras / Mais baratas)"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Preço</span>
                  {renderSortIcon('price')}
                </div>
              </th>

              {/* Ação */}
              <th className="py-3 pl-2 pr-4 xl:pr-5 text-center w-[72px] whitespace-nowrap">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-[13px]">
            {sortedTransactions.map((tx) => (
              <tr
                key={tx.id}
                className="hover:bg-slate-800/30 transition-colors group"
              >
                <td className="py-3 pl-4 pr-2.5 xl:pl-5 xl:pr-3 font-medium text-slate-100 break-words leading-snug max-w-[210px] 2xl:max-w-[280px]">
                  {tx.description}
                </td>
                <td className="py-3 px-2.5 xl:px-3 text-slate-300 break-words leading-snug max-w-[170px] 2xl:max-w-[220px]">
                  {tx.company || '—'}
                </td>
                <td className="py-3 px-2.5 xl:px-3 text-slate-300 whitespace-nowrap">
                  {formatDate(tx.date)}
                </td>
                <td className="py-3 px-2.5 xl:px-3 whitespace-nowrap">
                  <Badge type={tx.type} />
                </td>
                <td className="py-3 px-2.5 xl:px-3 whitespace-nowrap">
                  <CategoryBadge category={tx.category} />
                </td>
                <td className="py-3 px-2 text-slate-300 text-center whitespace-nowrap text-xs">
                  {tx.currentInstallment ? `${tx.currentInstallment}/${tx.installments}` : `${tx.installments || 1}x`}
                </td>
                <td className="py-3 px-2.5 xl:px-3 text-right font-semibold text-slate-100 whitespace-nowrap">
                  {formatCurrency(tx.price)}
                </td>
                <td className="py-3 pl-2 pr-4 xl:pr-5 text-center">
                  <div className="flex items-center justify-center gap-0.5">
                    <button
                      onClick={() => onEditClick(tx)}
                      className="p-1.5 text-slate-500 hover:text-emerald-400 hover:bg-emerald-950/40 rounded-lg transition-colors"
                      title="Editar transação (descrição, empresa e categoria)"
                      aria-label={`Editar transação ${tx.description}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteClick(tx)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                      title="Excluir transação"
                      aria-label={`Excluir transação ${tx.description}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
