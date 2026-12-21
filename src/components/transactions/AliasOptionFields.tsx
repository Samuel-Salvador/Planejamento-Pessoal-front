import React from 'react';
import { Input } from '../common/Input';
import { Tag } from 'lucide-react';

interface AliasOptionFieldsProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  rawName: string;
  onRawNameChange: (value: string) => void;
  company?: string;
  category?: string;
  error?: string | null;
}

export const AliasOptionFields: React.FC<AliasOptionFieldsProps> = ({
  enabled,
  onToggle,
  rawName,
  onRawNameChange,
  company,
  category,
  error,
}) => {
  const trimmedRaw = rawName.trim();
  const trimmedCompany = company?.trim() || '';
  const trimmedCategory =
    category?.trim() && category.trim().toLowerCase() !== 'sem categoria'
      ? category.trim()
      : '';

  return (
    <div className="space-y-2.5 pt-1">
      <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-slate-300 hover:text-slate-100 transition-colors">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          className="w-4 h-4 rounded border-slate-700 bg-slate-900 cursor-pointer"
        />
        <Tag className="w-3.5 h-3.5 text-emerald-400" />
        <span>Criar apelido de empresa</span>
      </label>

      {enabled && (
        <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-2.5">
          <Input
            label="Trecho no CSV (contém)"
            placeholder="Ex.: Uber"
            value={rawName}
            onChange={(e) => onRawNameChange(e.target.value)}
            error={error || undefined}
          />
          {trimmedRaw && trimmedCompany ? (
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Quando o CSV contiver{' '}
              <span className="font-mono text-slate-200 bg-slate-800/80 px-1 py-0.5 rounded">
                {trimmedRaw}
              </span>
              , usar{' '}
              <span className="font-medium text-emerald-400">{trimmedCompany}</span>
              {trimmedCategory && (
                <>
                  {' '}
                  · categoria{' '}
                  <span className="font-medium text-slate-200">{trimmedCategory}</span>
                </>
              )}
              .
            </p>
          ) : (
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Preencha o trecho que aparece no CSV e o campo Empresa acima (comparação por contém, ignorando maiúsculas/minúsculas).
            </p>
          )}
        </div>
      )}
    </div>
  );
};
