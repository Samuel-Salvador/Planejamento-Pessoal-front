export type TransactionType = 'Crédito' | 'Débito' | 'Pix';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  birthday: string;
  password?: string;
  balance: number;
  income: number;
  invoiceClosingDate: number;
  transactionGroups: string[];
}

export interface Transaction {
  id: number;
  description: string;
  company?: string | null;
  date: string;
  price: number;
  installments: number;
  currentInstallment?: number;
  category: string;
  type: TransactionType;
  group: string;
  userId: number;
}

export interface UpdateTransactionDTO {
  id: number;
  description?: string;
  company?: string;
  category?: string;
}

export interface CompanyAlias {
  id: number;
  userId: number;
  rawName: string;
  displayName: string;
  defaultCategory?: string | null;
}

export interface LoginResponse {
  token: string;
}

export interface DecodedToken {
  id: number;
  iat?: number;
  exp?: number;
}
