import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { CompanyAlias } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export interface SaveCompanyAliasDTO {
  rawName: string;
  displayName: string;
  defaultCategory?: string;
}

export function useCompanyAliases() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ['company-aliases', userId];

  const aliasesQuery = useQuery({
    queryKey,
    queryFn: async () => {
      if (!userId) return [];
      const response = await api.get<CompanyAlias[]>(`company-aliases/${userId}`);
      return response.data || [];
    },
    enabled: !!userId,
  });

  const addAliasMutation = useMutation({
    mutationFn: async (data: SaveCompanyAliasDTO) => {
      if (!userId) throw new Error('Usuário não autenticado');
      const response = await api.post<CompanyAlias>('company-aliases', {
        userId,
        rawName: data.rawName.trim(),
        displayName: data.displayName.trim(),
        defaultCategory: data.defaultCategory?.trim() || null,
      });
      return response.data;
    },
    onSuccess: async () => {
      toast.success('Apelido cadastrado com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['company-aliases'] });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.[0]?.message || 'Erro ao cadastrar apelido.';
      toast.error(msg);
    },
  });

  const updateAliasMutation = useMutation({
    mutationFn: async (data: { id: number; rawName: string; displayName: string; defaultCategory?: string }) => {
      const response = await api.put<CompanyAlias>(`company-aliases/${data.id}`, {
        rawName: data.rawName.trim(),
        displayName: data.displayName.trim(),
        defaultCategory: data.defaultCategory?.trim() || null,
      });
      return response.data;
    },
    onSuccess: async () => {
      toast.success('Apelido atualizado com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['company-aliases'] });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.[0]?.message || 'Erro ao atualizar apelido.';
      toast.error(msg);
    },
  });

  const deleteAliasMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`company-aliases/${id}`);
      return id;
    },
    onSuccess: async () => {
      toast.success('Apelido removido com sucesso!');
      await queryClient.invalidateQueries({ queryKey: ['company-aliases'] });
    },
    onError: () => {
      toast.error('Erro ao remover apelido.');
    },
  });

  return {
    aliases: aliasesQuery.data || [],
    isLoadingAliases: aliasesQuery.isLoading,
    addAlias: addAliasMutation.mutateAsync,
    isAddingAlias: addAliasMutation.isPending,
    updateAlias: updateAliasMutation.mutateAsync,
    isUpdatingAlias: updateAliasMutation.isPending,
    deleteAlias: deleteAliasMutation.mutateAsync,
    isDeletingAlias: deleteAliasMutation.isPending,
  };
}
