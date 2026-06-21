export type AccountId = 'capital' | 'dollar' | 'orders' | 'bank' | 'returns';

export interface Account {
  id: AccountId;
  name: string;
  balance: number;
  currency: 'LYD' | 'USD';
  color: string;
}

export type TransactionType = 
  | 'add_fund' 
  | 'expense' 
  | 'buy_dollar' 
  | 'buy_card' 
  | 'buy_order' 
  | 'convert_to_returns' 
  | 'transfer'
  | 'move_to_capital';

export interface Transaction {
  id: string;
  type: TransactionType;
  sourceAccountId: AccountId;
  targetAccountId?: AccountId;
  value: number; // The primary value in the account's currency
  exchangeRate?: number;
  resultValue?: number; // Calculated value (e.g., LYD result of USD buy/order)
  name: string;
  note?: string;
  date: string;
  linkedTransactionId?: string;
  category?: string;
  aiInsight?: string;
  isConvertedToReturns?: boolean;
}

export interface FinanceData {
  accounts: Record<AccountId, Account>;
  transactions: Transaction[];
}
