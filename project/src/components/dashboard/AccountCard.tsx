"use client";

import React from 'react';
import { Account } from '@/types/finance';
import Link from 'next/link';
import { ArrowUpLeft, Wallet, CreditCard, Box, Landmark, Coins } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AccountCardProps {
  account: Account;
}

const getAccountIcon = (id: string) => {
  switch(id) {
    case 'capital': return <Coins size={24} />;
    case 'dollar': return <Wallet size={24} />;
    case 'orders': return <Box size={24} />;
    case 'bank': return <Landmark size={24} />;
    case 'returns': return <CreditCard size={24} />;
    default: return <Wallet size={24} />;
  }
};

export const AccountCard = ({ account }: AccountCardProps) => {
  return (
    <Link 
      href={`/account/${account.id}`}
      className="group relative block"
    >
      <div className="absolute -inset-1 bg-gradient-to-br from-primary/20 to-transparent rounded-[2rem] opacity-0 group-hover:opacity-100 transition-all duration-500 blur-sm" />
      <div className="relative bg-white dark:bg-zinc-900 border border-border/50 p-7 rounded-[2rem] h-full flex flex-col justify-between hover:translate-y-[-8px] transition-all duration-300 premium-shadow">
        <div className="flex justify-between items-start mb-10">
          <div 
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg" 
            style={{ backgroundColor: `${account.color}15`, color: account.color }}
          >
            {getAccountIcon(account.id)}
          </div>
          <div className="text-muted-foreground group-hover:text-primary transition-colors">
            <ArrowUpLeft size={20} />
          </div>
        </div>
        
        <div className="space-y-2">
          <h3 className="text-muted-foreground font-bold text-sm">{account.name.split(' (')[0]}</h3>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-foreground number-font leading-tight">
              {account.balance.toLocaleString('en-US', { minimumFractionDigits: 0 })}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest mt-1" style={{ color: account.color }}>
              {account.currency}
            </span>
          </div>
        </div>

        <div className="mt-6 h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-1000" 
            style={{ width: '100%', backgroundColor: account.color }} 
          />
        </div>
      </div>
    </Link>
  );
};
