import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../hooks/useTransactions';
import { Header } from '../components/layout/Header';
import { MonthNavigator } from '../components/transactions/MonthNavigator';
import { GroupSelector } from '../components/transactions/GroupSelector';
import { TotalsSummary } from '../components/transactions/TotalsSummary';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { AddTransactionModal } from '../components/transactions/AddTransactionModal';
import { EditTransactionModal } from '../components/transactions/EditTransactionModal';
import { DeleteTransactionModal } from '../components/transactions/DeleteTransactionModal';
import { ImportCsvModal } from '../components/transactions/ImportCsvModal';
import { SettingsModal } from '../components/settings/SettingsModal';
import { CategoryDonutChart } from '../components/charts/CategoryDonutChart';
import { Button } from '../components/common/Button';
import { Transaction } from '../types';
import { Plus, Upload } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Cálculo inicial do mês/ano baseado no dia de fechamento da fatura
  // O backend define o ciclo do mês M como [dia_fechamento/M, dia_fechamento/(M+1) - 1]
  const [currentDate] = useState(() => {
    const now = new Date();
    const day = now.getDate();
    const closingDate = user?.invoiceClosingDate || 1;
    let month = now.getMonth() + 1; // 1-12
    let year = now.getFullYear();

    if (day < closingDate) {
      month -= 1;
      if (month < 1) {
        month = 12;
        year -= 1;
      }
    }
    return { month, year };
  });

  const [month, setMonth] = useState<number>(currentDate.month);
  const [year, setYear] = useState<number>(currentDate.year);
  const [selectedGroup, setSelectedGroup] = useState<string>('Dia a dia');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Controle de Modais
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);

  // Hooks de Dados
  const {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    isDeleting,
    importBatchTransactions,
    isImportingBatch,
    creditTotal,
    debitTotal,
  } = useTransactions(month, year, selectedGroup);

  // Navegação de Mês
  const handlePrevMonth = () => {
    setSelectedCategory(null);
    if (month > 1) {
      setMonth(month - 1);
    } else {
      setMonth(12);
      setYear(year - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedCategory(null);
    if (month < 12) {
      setMonth(month + 1);
    } else {
      setMonth(1);
      setYear(year + 1);
    }
  };

  const filteredTransactions = useMemo(() => {
    if (!selectedCategory) return transactions;
    return transactions.filter(
      (tx) => (tx.category?.trim() || 'Outros') === selectedCategory
    );
  }, [transactions, selectedCategory]);

  const handleDeleteClick = (transaction: Transaction) => {
    setTransactionToDelete(transaction);
    setIsDeleteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Header com Saldo e Menu */}
      <Header
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 xl:px-8 py-6 sm:py-8 space-y-6">
        {/* Barra Superior: Filtro de Grupo, Navegação de Mês e Botão de Adição */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <GroupSelector
              groups={user?.transactionGroups || []}
              selectedGroup={selectedGroup}
              onSelectGroup={(grp) => {
                setSelectedGroup(grp);
                setSelectedCategory(null);
              }}
            />
          </div>

          <div className="flex-1 max-w-md mx-auto w-full">
            <MonthNavigator
              month={month}
              year={year}
              selectedGroup={selectedGroup}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsImportModalOpen(true)}
              className="w-full sm:w-auto"
            >
              <Upload className="w-4 h-4" />
              <span>Importar CSV</span>
            </Button>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Transação</span>
            </Button>
          </div>
        </div>

        {/* Resumo de Totais: Fatura e Débitos */}
        <TotalsSummary creditTotal={creditTotal} debitTotal={debitTotal} />

        {/* Grid Principal: Tabela de Transações e Gráfico de Categorias */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          {/* Tabela de Transações */}
          <div className="min-w-0 space-y-4">
            <TransactionTable
              transactions={filteredTransactions}
              isLoading={isLoading}
              onDeleteClick={handleDeleteClick}
              onEditClick={(tx) => setTransactionToEdit(tx)}
            />
          </div>

          {/* Gráfico Donut de Categorias */}
          <div className="min-w-0">
            <CategoryDonutChart
              transactions={transactions}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </div>
      </main>

      {/* Modal Adicionar Transação */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        groups={user?.transactionGroups || []}
        selectedGroup={selectedGroup}
        onAddTransaction={addTransaction}
      />

      {/* Modal Importar CSV */}
      <ImportCsvModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        groups={user?.transactionGroups || []}
        selectedGroup={selectedGroup}
        month={month}
        year={year}
        existingCount={transactions.length}
        onImportBatch={importBatchTransactions}
        isImporting={isImportingBatch}
      />

      {/* Modal Editar Transação */}
      <EditTransactionModal
        isOpen={!!transactionToEdit}
        onClose={() => setTransactionToEdit(null)}
        transaction={transactionToEdit}
        onUpdateTransaction={updateTransaction}
      />

      {/* Modal Confirmar Exclusão */}
      <DeleteTransactionModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setTransactionToDelete(null);
        }}
        transaction={transactionToDelete}
        onConfirmDelete={deleteTransaction}
        isDeleting={isDeleting}
      />

      {/* Modal de Configurações do Usuário */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
};
