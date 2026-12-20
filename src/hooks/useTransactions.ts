import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { Transaction, TransactionType } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export interface CreateTransactionDTO {
  description: string;
  company?: string;
  date: string;
  price: number;
  installments: number;
  category: string;
  type: TransactionType;
  group: string;
}

export function useTransactions(month: number, year: number, group: string) {
  const { user, userId } = useAuth();
  const queryClient = useQueryClient();

  const isGroupFilter = group && group !== 'Dia a dia';

  const queryKey = ['transactions', userId, isGroupFilter ? group : `${month}-${year}`];

  const transactionsQuery = useQuery({
    queryKey,
    queryFn: async () => {
      if (!userId) return [];
      const endpoint = isGroupFilter
        ? `transactions/${userId}/${encodeURIComponent(group)}`
        : `transactions/${userId}/${month}/${year}`;
      
      const response = await api.get<Transaction[]>(endpoint);
      return response.data || [];
    },
    enabled: !!userId,
  });

  const addTransactionMutation = useMutation({
    mutationFn: async (data: CreateTransactionDTO) => {
      if (!userId || !user) throw new Error('Usuário não autenticado');

      const response = await api.post<Transaction>('transactions', {
        ...data,
        price: Number(data.price),
        installments: Number(data.installments),
        userId,
      });

      return response.data;
    },
    onSuccess: async () => {
      toast.success('Transação adicionada com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (error: any) => {
      console.error('Erro ao adicionar transação:', error);
      toast.error('Erro ao adicionar transação. Verifique os dados e tente novamente.');
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: async (transaction: Transaction) => {
      if (!userId || !user) throw new Error('Usuário não autenticado');

      await api.delete(`transactions/${transaction.id}`);
      return transaction.id;
    },
    onSuccess: async () => {
      toast.success('Transação removida com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (error: any) => {
      console.error('Erro ao remover transação:', error);
      toast.error('Erro ao remover transação. Tente novamente.');
    },
  });

  const updateTransactionMutation = useMutation({
    mutationFn: async (data: { id: number; description?: string; company?: string; category?: string }) => {
      if (!userId || !user) throw new Error('Usuário não autenticado');

      const response = await api.put<Transaction>(`transactions/${data.id}`, {
        description: data.description?.trim(),
        company: data.company !== undefined ? data.company.trim() : undefined,
        category: data.category?.trim() || 'Sem categoria',
      });

      return response.data;
    },
    onSuccess: async () => {
      toast.success('Transação atualizada com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (error: any) => {
      console.error('Erro ao atualizar transação:', error);
      toast.error('Erro ao atualizar transação. Tente novamente.');
    },
  });

  const importBatchMutation = useMutation({
    mutationFn: async ({
      items,
      replaceMonth,
      month: targetMonth,
      year: targetYear,
    }: {
      items: CreateTransactionDTO[];
      replaceMonth?: boolean;
      month?: number;
      year?: number;
    }) => {
      if (!userId || !user) throw new Error('Usuário não autenticado');

      // Se for para substituir o mês, remove previamente as transações de crédito do mês (preservando parcelas anteriores e débito/pix)
      if (replaceMonth && targetMonth && targetYear) {
        await api.delete(
          `transactions/${userId}/${targetMonth}/${targetYear}/replace?creditOnly=true`
        );
      }

      const payload = items.map((item) => ({
        ...item,
        price: Number(item.price),
        installments: Number(item.installments),
        userId,
      }));

      const response = await api.post<Transaction[]>('transactions/batch', payload);
      return response.data;
    },
    onSuccess: async (data) => {
      toast.success(`${data.length} transações importadas com sucesso!`);
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (error: any) => {
      console.error('Erro ao importar transações em lote:', error);
      toast.error('Erro ao importar transações. Verifique os dados e tente novamente.');
    },
  });

  // Cálculos dinâmicos
  const transactions = transactionsQuery.data || [];

  const creditTotal = transactions
    .filter((t) => t.type === 'Crédito')
    .reduce((acc, curr) => acc + Number(curr.price), 0);

  const debitTotal = transactions
    .filter((t) => t.type === 'Débito' || t.type === 'Pix')
    .reduce((acc, curr) => acc + Number(curr.price), 0);

  return {
    transactions,
    isLoading: transactionsQuery.isLoading,
    isError: transactionsQuery.isError,
    error: transactionsQuery.error,
    refetch: transactionsQuery.refetch,
    addTransaction: addTransactionMutation.mutateAsync,
    isAdding: addTransactionMutation.isPending,
    updateTransaction: updateTransactionMutation.mutateAsync,
    isUpdating: updateTransactionMutation.isPending,
    deleteTransaction: deleteTransactionMutation.mutateAsync,
    isDeleting: deleteTransactionMutation.isPending,
    importBatchTransactions: importBatchMutation.mutateAsync,
    isImportingBatch: importBatchMutation.isPending,
    creditTotal,
    debitTotal,
  };
}
