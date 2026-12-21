import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils';
import { PieChart as PieIcon, X } from 'lucide-react';

interface CategoryDonutChartProps {
  transactions: Transaction[];
  selectedCategory?: string | null;
  onSelectCategory?: (category: string | null) => void;
}

const COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#e11d48', // rose
];

const MAX_VISIBLE_CATEGORIES = 5;

const formatPercentage = (pct: number) => `${pct.toFixed(1).replace('.', ',')}%`;

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  transactions,
  selectedCategory = null,
  onSelectCategory,
}) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const { chartData, total } = useMemo(() => {
    const categoryMap = new Map<string, number>();

    transactions.forEach((tx) => {
      const category = tx.category?.trim() || 'Outros';
      const price = Number(tx.price) || 0;
      categoryMap.set(category, (categoryMap.get(category) || 0) + price);
    });

    const sum = Array.from(categoryMap.values()).reduce((acc, v) => acc + v, 0);

    const sorted = Array.from(categoryMap.entries())
      .map(([name, value]) => ({
        name,
        value,
        percentage: sum > 0 ? (value / sum) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({
        ...item,
        color: COLORS[index % COLORS.length],
      }));

    return { chartData: sorted, total: sum };
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="w-full bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[320px] text-center">
        <div className="w-12 h-12 rounded-xl bg-slate-800/60 flex items-center justify-center text-slate-500 mb-3">
          <PieIcon className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-slate-300">Sem dados para o gráfico</p>
        <p className="text-xs text-slate-500 mt-1">Adicione despesas para visualizar os gastos por categoria.</p>
      </div>
    );
  }

  const focusCategory = hoveredCategory || selectedCategory || null;
  const focusItem = focusCategory
    ? chartData.find((item) => item.name === focusCategory) || null
    : null;

  const visibleCategories = isExpanded
    ? chartData
    : chartData.slice(0, MAX_VISIBLE_CATEGORIES);
  const hasMore = chartData.length > MAX_VISIBLE_CATEGORIES;

  const handleToggleCategory = (categoryName: string) => {
    if (!onSelectCategory) return;
    onSelectCategory(selectedCategory === categoryName ? null : categoryName);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700/80 px-3.5 py-2 rounded-xl shadow-2xl backdrop-blur-md text-xs z-20">
          <p className="font-semibold text-slate-200 flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: data.color }}
            />
            {data.name}
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-slate-100 font-bold text-sm tabular-nums">
              {formatCurrency(data.value)}
            </p>
            <span className="text-xs font-semibold tabular-nums" style={{ color: data.color }}>
              {formatPercentage(data.percentage)}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-sm flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-emerald-400" />
          Gastos por Categoria
        </h3>
        {selectedCategory && onSelectCategory && (
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full transition-colors"
          >
            Limpar
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Gráfico Donut com centro dinâmico */}
      <div className="relative w-full h-52 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              onMouseEnter={(_, index) => {
                const entry = chartData[index];
                if (entry) setHoveredCategory(entry.name);
              }}
              onMouseLeave={() => setHoveredCategory(null)}
              onClick={(_, index) => {
                const entry = chartData[index];
                if (entry) handleToggleCategory(entry.name);
              }}
            >
              {chartData.map((entry) => {
                const isDimmed = !!focusCategory && focusCategory !== entry.name;
                return (
                  <Cell
                    key={`cell-${entry.name}`}
                    fill={entry.color}
                    fillOpacity={isDimmed ? 0.3 : 1}
                    stroke="#0f172a"
                    strokeWidth={2}
                    className={onSelectCategory ? 'cursor-pointer transition-opacity duration-200' : 'transition-opacity duration-200'}
                  />
                );
              })}
            </Pie>
            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 20 }} />
          </PieChart>
        </ResponsiveContainer>

        {/* Resumo central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-14">
          {focusItem ? (
            <>
              <span
                className="text-[10.5px] uppercase tracking-wider text-slate-400 max-w-full truncate"
                title={focusItem.name}
              >
                {focusItem.name}
              </span>
              <span className="text-sm font-bold text-slate-100 mt-0.5 tabular-nums">
                {formatCurrency(focusItem.value)}
              </span>
              <span
                className="text-[11px] font-semibold mt-0.5 tabular-nums"
                style={{ color: focusItem.color }}
              >
                {formatPercentage(focusItem.percentage)}
              </span>
            </>
          ) : (
            <>
              <span className="text-[10.5px] uppercase tracking-wider text-slate-400">
                Total do mês
              </span>
              <span className="text-[15px] font-bold text-slate-100 mt-0.5 tabular-nums">
                {formatCurrency(total)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legenda vertical ordenada com barras proporcionais */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-1.5">
        {visibleCategories.map((item) => {
          const isHovered = hoveredCategory === item.name;
          const isSelected = selectedCategory === item.name;
          const isDimmed = !!focusCategory && focusCategory !== item.name;

          return (
            <button
              key={item.name}
              type="button"
              onMouseEnter={() => setHoveredCategory(item.name)}
              onMouseLeave={() => setHoveredCategory(null)}
              onClick={() => handleToggleCategory(item.name)}
              className={`w-full flex flex-col gap-1.5 px-2.5 py-1.5 rounded-xl border text-left transition-all duration-150 ${
                onSelectCategory ? 'cursor-pointer' : 'cursor-default'
              } ${
                isSelected
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : isHovered
                    ? 'bg-slate-950/65 border-slate-700/90'
                    : 'bg-transparent border-transparent hover:bg-slate-950/65 hover:border-slate-700/90'
              } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-200 font-medium truncate" title={item.name}>
                    {item.name}
                  </span>
                </div>
                <div className="flex items-baseline gap-2 flex-shrink-0 tabular-nums">
                  <span className="text-slate-100 font-semibold">
                    {formatCurrency(item.value)}
                  </span>
                  <span className="text-slate-400 text-[11px] font-medium min-w-[38px] text-right">
                    {formatPercentage(item.percentage)}
                  </span>
                </div>
              </div>

              <div className="w-full h-1 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </button>
          );
        })}

        {hasMore && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="mt-2 w-full py-1.5 px-3 rounded-xl border border-dashed border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
          >
            {isExpanded ? 'Mostrar menos' : `Ver todas (${chartData.length})`}
          </button>
        )}
      </div>
    </div>
  );
};
