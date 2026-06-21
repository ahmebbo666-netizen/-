"use client";

import React from 'react';
import { useFinance } from '@/context/FinanceContext';

export const OverviewCircle = () => {
  const { data } = useFinance();
  
  const USD_RATE = 6.80;
  const totalLYD = Object.values(data.accounts).reduce((acc, account) => {
    if (account.currency.includes('LYD')) return acc + account.balance;
    return acc + (account.balance * USD_RATE);
  }, 0);

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col items-center">
        <span className="text-5xl md:text-7xl font-black text-foreground number-font leading-none mb-4">
          {totalLYD.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-primary font-bold text-xl tracking-widest uppercase">LYD</span>
          <div className="w-1.5 h-1.5 rounded-full bg-border" />
          <span className="text-muted-foreground font-medium text-lg">دينار ليبي</span>
        </div>
      </div>
    </div>
  );
};