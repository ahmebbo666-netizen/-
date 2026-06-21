"use client";

import React from 'react';
import { useFinance } from '@/context/FinanceContext';
import { OverviewCircle } from '@/components/dashboard/OverviewCircle';
import { AccountCard } from '@/components/dashboard/AccountCard';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, TrendingUp, LayoutDashboard, FileText, Bell, User } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { data, isLoading } = useFinance();

  if (isLoading) {
    return (
      <div className="min-h-screen p-8 space-y-8 max-w-7xl mx-auto">
        <Skeleton className="h-64 w-64 rounded-full mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 bg-slate-50/50 dark:bg-zinc-950">
      {/* Top Navbar */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <TrendingUp className="text-white" size={22} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-foreground leading-tight tracking-tight">موني فلو <span className="text-primary">برو</span></h1>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">MoneyFlow Pro</span>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-1 bg-muted/50 p-1 rounded-full border border-border/50">
            <Link href="/" className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-background shadow-sm text-primary text-sm font-bold transition-all">
              <LayoutDashboard size={16} />
              لوحة التحكم
            </Link>
            <Link href="/reports" className="flex items-center gap-2 px-4 py-1.5 rounded-full text-muted-foreground hover:text-foreground text-sm font-medium transition-all">
              <FileText size={16} />
              التقارير المالية
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="w-px h-6 bg-border mx-1 hidden sm:block" />
            <button className="w-10 h-10 rounded-full bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
              <Bell size={20} />
            </button>
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary overflow-hidden">
               <User size={20} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-10 space-y-16">
        {/* Hero Section with Overview */}
        <section className="relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-border/50 p-8 md:p-12 premium-shadow">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center lg:text-right">
              <div>
                <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-2">إجمالي الميزانية</h2>
                <OverviewCircle />
              </div>
              <p className="text-muted-foreground max-w-md mx-auto lg:mx-0 leading-relaxed">
                مرحباً بك في لوحة تحكم MoneyFlow Pro. إليك ملخص سريع لأرصدتك في جميع الحسابات مقيمة بالدينار الليبي.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-slate-50 dark:bg-zinc-800/50 p-6 rounded-3xl border border-border/50">
                  <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">النمو الشهري</span>
                  <span className="text-2xl font-black text-foreground number-font">+12.5%</span>
               </div>
               <div className="bg-slate-50 dark:bg-zinc-800/50 p-6 rounded-3xl border border-border/50">
                  <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">العمليات اليومية</span>
                  <span className="text-2xl font-black text-foreground number-font">24</span>
               </div>
               <div className="col-span-2 bg-primary/5 p-6 rounded-3xl border border-primary/10 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-primary uppercase block mb-1">حالة التدفق المالي</span>
                    <span className="text-lg font-bold text-primary">مستقر وإيجابي</span>
                  </div>
                  <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white">
                    <TrendingUp size={24} />
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* Accounts Grid */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-3">
                <PieChart className="text-primary" size={28} />
                إدارة الحسابات
              </h2>
              <p className="text-sm text-muted-foreground">عرض الأرصدة الحالية في جميع المحافظ والحسابات</p>
            </div>
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-muted px-4 py-2 rounded-full border border-border/50">
              تحديث مباشر
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {Object.values(data.accounts).map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </section>

        {/* Recent Transactions */}
        {data.transactions.length > 0 && (
          <section className="space-y-8">
             <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground tracking-tight">آخر العمليات</h2>
              <Link href="/reports" className="text-sm font-bold text-primary hover:underline bg-primary/10 px-6 py-2 rounded-full">عرض الكل</Link>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-[2rem] border border-border/50 overflow-hidden premium-shadow">
              <div className="divide-y divide-border/50">
                {data.transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <div className="flex items-center gap-5">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm",
                        tx.type.includes('add') ? 'bg-primary/10 text-primary' : 'bg-slate-100 dark:bg-zinc-800 text-foreground'
                      )}>
                         {tx.type === 'add_fund' ? '↑' : tx.type === 'expense' ? '↓' : '⇄'}
                      </div>
                      <div>
                        <p className="text-base font-bold text-foreground">{tx.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{new Date(tx.date).toLocaleDateString('ar-LY', { day: 'numeric', month: 'long' })}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className={cn("text-xl font-black number-font", tx.type.includes('add') ? 'text-primary' : 'text-foreground')}>
                        {tx.type.includes('expense') ? '-' : ''}{tx.value.toLocaleString()}
                        <span className="text-[10px] font-bold mr-2 opacity-60">
                          {data.accounts[tx.sourceAccountId]?.currency || ''}
                        </span>
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase mt-1 font-bold tracking-wider">{tx.category || 'عام'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
