
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { FinanceData, Transaction, AccountId, Account } from '@/types/finance';
import { toast } from '@/hooks/use-toast';

interface FinanceContextType {
  data: FinanceData;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
  deleteTransaction: (id: string) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  convertToReturns: (txId: string) => void;
  isLoading: boolean;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const INITIAL_DATA: FinanceData = {
  accounts: {
    capital: { id: 'capital', name: 'رأس المال (Capital)', balance: 0, currency: 'LYD', color: '#10b981' },
    dollar: { id: 'dollar', name: 'الدولار (Dollar)', balance: 0, currency: 'USD', color: '#059669' },
    orders: { id: 'orders', name: 'الطلبيات (Orders)', balance: 0, currency: 'USD', color: '#047857' },
    bank: { id: 'bank', name: 'الحساب المصرفي (Bank)', balance: 0, currency: 'LYD', color: '#34d399' },
    returns: { id: 'returns', name: 'العوائد (Returns)', balance: 0, currency: 'LYD', color: '#022c22' },
  },
  transactions: [],
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<FinanceData>(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedData = localStorage.getItem('moneyflow_data_v4');
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse financial data", e);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('moneyflow_data_v4', JSON.stringify(data));
    }
  }, [data, isLoading]);

  const addTransaction = (t: Omit<Transaction, 'id' | 'date'>) => {
    const newId = crypto.randomUUID();
    
    // ضبط الحساب المستهدف تلقائياً لضمان الربط
    let finalTargetId = t.targetAccountId;
    if (t.type === 'buy_dollar') finalTargetId = 'dollar';
    if (t.type === 'buy_card') finalTargetId = 'orders';
    if (t.type === 'move_to_capital') finalTargetId = 'capital';

    const newTransaction: Transaction = {
      ...t,
      targetAccountId: finalTargetId,
      id: newId,
      date: new Date().toISOString(),
    };

    setData(prev => {
      // استخدام نسخة عميقة لتجنب Mutation
      const nextAccounts = JSON.parse(JSON.stringify(prev.accounts));
      const updatedAccounts = updateBalances(nextAccounts, newTransaction, 'add');
      
      return {
        ...prev,
        accounts: updatedAccounts,
        transactions: [newTransaction, ...prev.transactions]
      };
    });

    toast({ title: "تمت إضافة العملية بنجاح" });
  };

  const deleteTransaction = (id: string) => {
    setData(prev => {
      const transactionToDelete = prev.transactions.find(t => t.id === id);
      if (!transactionToDelete) return prev;

      const nextAccounts = JSON.parse(JSON.stringify(prev.accounts));
      const updatedAccounts = updateBalances(nextAccounts, transactionToDelete, 'remove');

      return {
        ...prev,
        accounts: updatedAccounts,
        transactions: prev.transactions.filter(t => t.id !== id)
      };
    });
    toast({ title: "تم حذف العملية بنجاح" });
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setData(prev => {
      const oldTx = prev.transactions.find(t => t.id === id);
      if (!oldTx) return prev;
      
      let nextAccounts = JSON.parse(JSON.stringify(prev.accounts));
      nextAccounts = updateBalances(nextAccounts, oldTx, 'remove');
      const updatedTx = { ...oldTx, ...updates };
      nextAccounts = updateBalances(nextAccounts, updatedTx, 'add');
      
      return {
        ...prev,
        accounts: nextAccounts,
        transactions: prev.transactions.map(t => t.id === id ? updatedTx : t)
      };
    });
  };

  const convertToReturns = (txId: string) => {
    setData(prev => {
      const tx = prev.transactions.find(t => t.id === txId);
      if (!tx || !tx.resultValue) return prev;
      if (tx.isConvertedToReturns) {
        toast({ title: "هذه العملية تم تحويلها مسبقاً", variant: "destructive" });
        return prev;
      }

      const nextTransactions = prev.transactions.map(t => 
        t.id === txId ? { ...t, isConvertedToReturns: true } : t
      );

      const returnTx: Transaction = {
        id: crypto.randomUUID(),
        type: 'convert_to_returns',
        sourceAccountId: 'returns',
        value: tx.resultValue,
        name: `عائد من طلبية: ${tx.name}`,
        date: new Date().toISOString(),
        category: 'عوائد مبيعات',
      };

      const nextAccounts = JSON.parse(JSON.stringify(prev.accounts));
      nextAccounts.returns = {
        ...nextAccounts.returns,
        balance: nextAccounts.returns.balance + tx.resultValue
      };

      return {
        ...prev,
        accounts: nextAccounts,
        transactions: [returnTx, ...nextTransactions]
      };
    });
    toast({ title: "تم تحويل القيمة إلى العوائد بنجاح" });
  };

  return (
    <FinanceContext.Provider value={{ data, addTransaction, deleteTransaction, updateTransaction, convertToReturns, isLoading }}>
      {children}
    </FinanceContext.Provider>
  );
};

function updateBalances(accounts: Record<AccountId, Account>, tx: Transaction, action: 'add' | 'remove'): Record<AccountId, Account> {
  const multiplier = action === 'add' ? 1 : -1;
  const result = accounts; // نستخدم الكائن الممرر (الذي تم نسخه مسبقاً)

  const adjust = (id: AccountId, amount: number) => {
    if (result[id]) {
      result[id].balance += amount;
    }
  };
  
  switch (tx.type) {
    case 'add_fund':
      adjust(tx.sourceAccountId, tx.value * multiplier);
      break;
    case 'expense':
      adjust(tx.sourceAccountId, -(tx.value * multiplier));
      break;
    case 'buy_dollar':
      if (tx.resultValue) {
        adjust('capital', -(tx.resultValue * multiplier));
      }
      adjust('dollar', tx.value * multiplier);
      break;
    case 'buy_card':
      adjust('dollar', -(tx.value * multiplier));
      adjust('orders', tx.value * multiplier);
      break;
    case 'buy_order':
      // خصم الدولار فقط من حساب الطلبيات
      adjust('orders', -(tx.value * multiplier));
      break;
    case 'convert_to_returns':
      adjust('returns', tx.value * multiplier);
      break;
    case 'move_to_capital':
      adjust('returns', -(tx.value * multiplier));
      adjust('capital', tx.value * multiplier);
      break;
    case 'transfer':
      if (tx.targetAccountId) {
        adjust(tx.sourceAccountId, -(tx.value * multiplier));
        adjust(tx.targetAccountId, tx.value * multiplier);
      }
      break;
  }

  return result;
}

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used within FinanceProvider");
  return context;
};
