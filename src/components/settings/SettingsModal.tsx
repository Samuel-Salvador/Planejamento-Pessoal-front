import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useUserActions } from '../../hooks/useUserActions';
import { useCompanyAliases } from '../../hooks/useCompanyAliases';
import { formatDate } from '../../utils';
import { User, FolderPlus, Trash2, AlertTriangle, Tag, Pencil, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'account' | 'groups' | 'aliases' | 'delete_account';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const {
    updateProfile,
    isUpdatingProfile,
    addGroup,
    isAddingGroup,
    removeGroup,
    isRemovingGroup,
    deleteAccount,
    isDeletingAccount,
  } = useUserActions();

  const {
    aliases,
    isLoadingAliases,
    addAlias,
    isAddingAlias,
    updateAlias,
    isUpdatingAlias,
    deleteAlias,
    isDeletingAlias,
  } = useCompanyAliases();

  const [activeTab, setActiveTab] = useState<TabType>('account');

  // Account form state
  const [income, setIncome] = useState<string>(user?.income !== undefined ? String(user.income) : '');
  const [balance, setBalance] = useState<string>(user?.balance !== undefined ? String(user.balance) : '');
  const [closingDate, setClosingDate] = useState<number>(user?.invoiceClosingDate || 1);

  useEffect(() => {
    if (isOpen && user) {
      setIncome(user.income !== undefined ? String(user.income) : '');
      setBalance(user.balance !== undefined ? String(user.balance) : '');
      setClosingDate(user.invoiceClosingDate || 1);
    }
  }, [isOpen, user]);

  // Group form state
  const [newGroupName, setNewGroupName] = useState<string>('');

  // Alias form state
  const [newRawName, setNewRawName] = useState<string>('');
  const [newDisplayName, setNewDisplayName] = useState<string>('');
  const [newDefaultCategory, setNewDefaultCategory] = useState<string>('');
  const [editingAliasId, setEditingAliasId] = useState<number | null>(null);
  const [editRawName, setEditRawName] = useState<string>('');
  const [editDisplayName, setEditDisplayName] = useState<string>('');
  const [editDefaultCategory, setEditDefaultCategory] = useState<string>('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        income: income !== '' ? Number(income) : undefined,
        balance: balance !== '' ? Number(balance) : undefined,
        invoiceClosingDate: Number(closingDate),
      });
    } catch {
      // Toast disparado no hook
    }
  };

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      toast.error('Informe um nome para o grupo.');
      return;
    }
    if (user?.transactionGroups?.includes(newGroupName.trim())) {
      toast.error('Este grupo já existe.');
      return;
    }
    try {
      await addGroup(newGroupName.trim());
      setNewGroupName('');
    } catch {
      // Toast disparado no hook
    }
  };

  const handleRemoveGroup = async (group: string) => {
    if (group === 'Dia a dia') {
      toast.error('O grupo padrão "Dia a dia" não pode ser removido.');
      return;
    }
    try {
      await removeGroup(group);
    } catch {
      // Toast disparado no hook
    }
  };

  const handleAddAlias = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRawName.trim() || !newDisplayName.trim()) {
      toast.error('Preencha o nome no CSV e o nome da empresa.');
      return;
    }
    try {
      await addAlias({
        rawName: newRawName.trim(),
        displayName: newDisplayName.trim(),
        defaultCategory: newDefaultCategory.trim() || undefined,
      });
      setNewRawName('');
      setNewDisplayName('');
      setNewDefaultCategory('');
    } catch {
      // Toast disparado no hook
    }
  };

  const handleStartEditAlias = (
    id: number,
    rawName: string,
    displayName: string,
    defaultCategory?: string | null
  ) => {
    setEditingAliasId(id);
    setEditRawName(rawName);
    setEditDisplayName(displayName);
    setEditDefaultCategory(defaultCategory || '');
  };

  const handleCancelEditAlias = () => {
    setEditingAliasId(null);
    setEditRawName('');
    setEditDisplayName('');
    setEditDefaultCategory('');
  };

  const handleSaveEditAlias = async (id: number) => {
    if (!editRawName.trim() || !editDisplayName.trim()) {
      toast.error('Preencha o nome no CSV e o nome da empresa.');
      return;
    }
    try {
      await updateAlias({
        id,
        rawName: editRawName.trim(),
        displayName: editDisplayName.trim(),
        defaultCategory: editDefaultCategory.trim() || undefined,
      });
      handleCancelEditAlias();
    } catch {
      // Toast disparado no hook
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      onClose();
    } catch {
      // Toast disparado no hook
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configurações do Usuário" maxWidth="3xl">
      <div className="flex flex-col md:flex-row gap-6 md:min-h-[380px]">
        {/* Sidebar Tabs */}
        <nav className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:pr-5 md:w-48 flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap transition-all ${
              activeTab === 'account'
                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <User className="w-4 h-4 flex-shrink-0" />
            <span>Dados</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('groups')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap transition-all ${
              activeTab === 'groups'
                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FolderPlus className="w-4 h-4 flex-shrink-0" />
            <span>Grupos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('aliases')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap transition-all ${
              activeTab === 'aliases'
                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Tag className="w-4 h-4 flex-shrink-0" />
            <span>Apelidos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('delete_account')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap transition-all ${
              activeTab === 'delete_account'
                ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/30'
            }`}
          >
            <Trash2 className="w-4 h-4 flex-shrink-0" />
            <span>Excluir Conta</span>
          </button>
        </nav>

        {/* Tab Content */}
        <div className="flex-1 min-w-0">
          {/* ABA DADOS DO USUÁRIO */}
          {activeTab === 'account' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Dados Pessoais
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Nome"
                    value={user?.name || ''}
                    disabled
                    className="bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                  <Input
                    label="Nome de Usuário"
                    value={user?.username || ''}
                    disabled
                    className="bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                  <Input
                    label="Data de Nascimento"
                    value={formatDate(user?.birthday || '')}
                    disabled
                    className="bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                  <Input
                    label="E-mail"
                    value={user?.email || ''}
                    disabled
                    className="bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="h-px bg-slate-800/80" />

              <div className="space-y-3">
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Configurações Financeiras
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Salário Mensal (R$)"
                    type="number"
                    step="0.01"
                    placeholder="Ex: 3500.00"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                  />
                  <Input
                    label="Saldo Atual (R$)"
                    type="number"
                    step="0.01"
                    placeholder="Ex: 1250.00"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Select
                    label="Dia de Fechamento da Fatura"
                    value={closingDate}
                    onChange={(e) => setClosingDate(Number(e.target.value))}
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                      <option key={day} value={day}>
                        Dia {day}
                      </option>
                    ))}
                  </Select>
                  <p className="text-xs text-slate-500">
                    Compras feitas antes do dia {closingDate} entram na fatura do mês anterior.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800/80">
                <Button type="submit" isLoading={isUpdatingProfile}>
                  Salvar Alterações
                </Button>
              </div>
            </form>
          )}

          {/* ABA GRUPOS */}
          {activeTab === 'groups' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-base font-semibold text-slate-100 mb-1">Grupos de Transações</h4>
                <p className="text-sm text-slate-400">
                  Crie grupos para categorizar despesas específicas (ex: Viagem, Reforma, Casamento).
                </p>
              </div>

              <form onSubmit={handleAddGroup} className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  placeholder="Novo grupo... Ex: Viagem Rio 2026"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" isLoading={isAddingGroup} className="whitespace-nowrap">
                  Adicionar Grupo
                </Button>
              </form>

              {/* Lista de grupos */}
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 max-h-72 overflow-y-auto space-y-2">
                {user?.transactionGroups?.map((group) => {
                  const isDefault = group === 'Dia a dia';
                  return (
                    <div
                      key={group}
                      className="flex items-center justify-between px-3.5 py-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80 text-sm"
                    >
                      <span className="font-medium text-slate-200">
                        {group}{' '}
                        {isDefault && (
                          <span className="text-[11px] text-emerald-400 ml-2 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800/40">
                            Padrão
                          </span>
                        )}
                      </span>

                      {!isDefault && (
                        <button
                          type="button"
                          onClick={() => handleRemoveGroup(group)}
                          disabled={isRemovingGroup}
                          className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors"
                          title="Remover grupo"
                          aria-label={`Remover grupo ${group}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ABA APELIDOS */}
          {activeTab === 'aliases' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-base font-semibold text-slate-100 mb-1">Apelidos de Empresas</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Mapeie trechos de nomes que vêm no CSV (ex.: <span className="text-slate-200 font-mono text-xs bg-slate-800/80 px-1.5 py-0.5 rounded">Uber</span>) para o nome da empresa desejado (ex.: <span className="text-emerald-400 font-medium">Uber</span>). Toda empresa que <strong className="text-slate-200">contiver</strong> o texto informado será substituída, ignorando maiúsculas e minúsculas.
                </p>
              </div>

              <form onSubmit={handleAddAlias} className="space-y-3.5 bg-slate-950/40 border border-slate-800/80 rounded-xl p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                  <Input
                    label="Nome no CSV"
                    placeholder="Ex.: Ifood**acasadalu"
                    value={newRawName}
                    onChange={(e) => setNewRawName(e.target.value)}
                  />
                  <Input
                    label="Nome da Empresa"
                    placeholder="Ex.: A casa da Lu"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3.5">
                  <div className="flex-1">
                    <Input
                      label="Categoria Padrão"
                      placeholder="Ex.: Ifood (opcional)"
                      value={newDefaultCategory}
                      onChange={(e) => setNewDefaultCategory(e.target.value)}
                    />
                  </div>
                  <Button type="submit" isLoading={isAddingAlias} className="whitespace-nowrap sm:mb-[1px]">
                    Adicionar Apelido
                  </Button>
                </div>
              </form>

              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 max-h-72 overflow-y-auto space-y-2">
                {isLoadingAliases ? (
                  <p className="text-sm text-slate-400 text-center py-6">Carregando apelidos...</p>
                ) : aliases.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">
                    Nenhum apelido cadastrado ainda.
                  </p>
                ) : (
                  aliases.map((alias) => {
                    const isEditing = editingAliasId === alias.id;
                    return (
                      <div
                        key={alias.id}
                        className="flex flex-col gap-2 px-3.5 py-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80 text-sm"
                      >
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <input
                                type="text"
                                value={editRawName}
                                onChange={(e) => setEditRawName(e.target.value)}
                                placeholder="Nome no CSV"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:ring-1 focus:ring-emerald-500"
                              />
                              <input
                                type="text"
                                value={editDisplayName}
                                onChange={(e) => setEditDisplayName(e.target.value)}
                                placeholder="Nome da Empresa"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:ring-1 focus:ring-emerald-500"
                              />
                              <input
                                type="text"
                                value={editDefaultCategory}
                                onChange={(e) => setEditDefaultCategory(e.target.value)}
                                placeholder="Categoria padrão"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={handleCancelEditAlias}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancelar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditAlias(alias.id)}
                                disabled={isUpdatingAlias}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Salvar</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0 flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <span className="font-mono text-xs text-slate-300 bg-slate-950/70 px-2 py-0.5 rounded border border-slate-800 break-all" title={alias.rawName}>
                                {alias.rawName}
                              </span>
                              <span className="text-slate-600">→</span>
                              <span className="font-medium text-emerald-400 break-words" title={alias.displayName}>
                                {alias.displayName}
                              </span>
                              {alias.defaultCategory && (
                                <span
                                  className="text-[11px] text-slate-300 bg-slate-800/80 border border-slate-700/70 px-2 py-0.5 rounded-full"
                                  title="Categoria padrão"
                                >
                                  {alias.defaultCategory}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStartEditAlias(
                                    alias.id,
                                    alias.rawName,
                                    alias.displayName,
                                    alias.defaultCategory
                                  )
                                }
                                className="text-slate-500 hover:text-emerald-400 p-1.5 rounded-lg hover:bg-emerald-950/30 transition-colors"
                                title="Editar apelido"
                                aria-label={`Editar apelido ${alias.rawName}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAlias(alias.id)}
                                disabled={isDeletingAlias}
                                className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors"
                                title="Remover apelido"
                                aria-label={`Remover apelido ${alias.rawName}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ABA EXCLUIR CONTA */}
          {activeTab === 'delete_account' && (
            <div className="space-y-5">
              <div className="p-5 bg-rose-950/40 border border-rose-800/50 rounded-xl text-rose-300 space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-rose-400 text-base">
                  <AlertTriangle className="w-5 h-5" />
                  <span>Zona de Perigo</span>
                </div>
                <p className="text-sm leading-relaxed">
                  Tem certeza que deseja excluir sua conta? Esta ação é{' '}
                  <strong className="text-rose-200 underline">permanente e irreversível</strong>. Todas as
                  suas transações, grupos, apelidos e dados cadastrais serão permanentemente apagados.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleDeleteAccount}
                  isLoading={isDeletingAccount}
                >
                  Excluir Minha Conta Definitivamente
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
