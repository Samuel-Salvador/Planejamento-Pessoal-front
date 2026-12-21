import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { AliasOptionFields } from './AliasOptionFields';
import { Transaction } from '../../types';
import { formatCurrency, formatDate } from '../../utils';
import { useCompanyAliases } from '../../hooks/useCompanyAliases';
import { Tag, FileText, Building2 } from 'lucide-react';

const editSchema = z.object({
  description: z.string().min(1, 'Informe a descrição da transação'),
  company: z.string().optional(),
  category: z.string().optional(),
});

type EditFormValues = z.infer<typeof editSchema>;

interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onUpdateTransaction: (data: { id: number; description: string; company: string; category: string }) => Promise<any>;
}

export const EditTransactionModal: React.FC<EditTransactionModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onUpdateTransaction,
}) => {
  const { addAlias } = useCompanyAliases();

  const [saveAlias, setSaveAlias] = useState(false);
  const [aliasRawName, setAliasRawName] = useState('');
  const [aliasError, setAliasError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      description: '',
      company: '',
      category: '',
    },
  });

  const watchedCompany = watch('company');
  const watchedCategory = watch('category');

  const resetAliasState = () => {
    setSaveAlias(false);
    setAliasRawName('');
    setAliasError(null);
  };

  useEffect(() => {
    if (transaction) {
      reset({
        description: transaction.description,
        company: transaction.company || '',
        category: transaction.category === 'Sem categoria' ? '' : transaction.category,
      });
      resetAliasState();
    }
  }, [transaction, reset]);

  const handleToggleSaveAlias = (checked: boolean) => {
    setSaveAlias(checked);
    setAliasError(null);
    if (checked && !aliasRawName.trim()) {
      const prefill = transaction?.company?.trim() || watchedCompany?.trim() || '';
      if (prefill) setAliasRawName(prefill);
    }
  };

  const onSubmit = async (data: EditFormValues) => {
    if (!transaction) return;

    const formattedCategory = data.category?.trim() ? data.category.trim() : 'Sem categoria';
    const formattedCompany = data.company?.trim() || '';

    if (saveAlias) {
      if (!aliasRawName.trim()) {
        setAliasError('Informe o trecho que aparece no CSV.');
        return;
      }
      if (!formattedCompany) {
        setAliasError('Informe o nome da empresa acima para criar o apelido.');
        return;
      }
      setAliasError(null);
    }

    try {
      await onUpdateTransaction({
        id: transaction.id,
        description: data.description.trim(),
        company: formattedCompany,
        category: formattedCategory,
      });

      if (saveAlias && formattedCompany) {
        try {
          await addAlias({
            rawName: aliasRawName.trim(),
            displayName: formattedCompany,
            defaultCategory:
              formattedCategory !== 'Sem categoria' ? formattedCategory : undefined,
          });
        } catch {
          // Toast de erro já disparado pelo hook useCompanyAliases
        }
      }

      resetAliasState();
      onClose();
    } catch (error) {
      // Toast já tratado no hook
    }
  };

  const handleClose = () => {
    resetAliasState();
    onClose();
  };

  if (!transaction) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Editar Transação" maxWidth="md">
      {/* Resumo da Transação */}
      <div className="mb-5 p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge type={transaction.type} />
          <span className="text-xs text-slate-400 font-medium">{formatDate(transaction.date)}</span>
          {transaction.installments > 1 && (
            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
              {transaction.currentInstallment ? `${transaction.currentInstallment}/${transaction.installments}` : `${transaction.installments}x`}
            </span>
          )}
        </div>
        <div className="text-sm font-bold text-slate-100">
          {formatCurrency(transaction.price)}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Descrição */}
        <Input
          label="Descrição"
          placeholder="Ex.: Compra do mês, Aluguel"
          leftIcon={<FileText className="w-4 h-4 text-slate-400" />}
          error={errors.description?.message}
          {...register('description')}
        />

        {/* Empresa */}
        <Input
          label="Empresa (Opcional)"
          placeholder="Ex.: Supermercado X, Netflix"
          leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
          error={errors.company?.message}
          {...register('company')}
        />

        {/* Categoria */}
        <Input
          label="Categoria"
          placeholder="Ex.: Alimentação, Moradia (ou deixe vazio para Sem categoria)"
          leftIcon={<Tag className="w-4 h-4 text-slate-400" />}
          error={errors.category?.message}
          {...register('category')}
        />

        {/* Criar apelido de empresa */}
        <AliasOptionFields
          enabled={saveAlias}
          onToggle={handleToggleSaveAlias}
          rawName={aliasRawName}
          onRawNameChange={(value) => {
            setAliasRawName(value);
            if (aliasError) setAliasError(null);
          }}
          company={watchedCompany}
          category={watchedCategory}
          error={aliasError}
        />

        {/* Ações */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Salvar Alterações
          </Button>
        </div>
      </form>
    </Modal>
  );
};
