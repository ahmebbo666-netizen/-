"use client";

import React, { useEffect, useState } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Brain, Download, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { aiFinancialReportSummary } from '@/ai/flows/ai-financial-report-summary';

export default function ReportsPage() {
  const router = useRouter();
  const { data } = useFinance();
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const USD_RATE = 6.80;
  const chartData = Object.values(data.accounts).map(acc => ({
    name: acc.name.split(' (')[0],
    balance: acc.currency === 'USD' ? acc.balance * USD_RATE : acc.balance,
    originalBalance: acc.balance,
    currency: acc.currency,
    color: acc.color
  }));

  const totalFunds = chartData.reduce((sum, item) => sum + item.balance, 0);

  const generateAiSummary = async () => {
    setIsSummarizing(true);
    try {
      const input = {
        totalFunds,
        capitalAccountBalance: data.accounts.capital.balance,
        dollarAccountBalance: data.accounts.dollar.balance,
        ordersAccountBalance: data.accounts.orders.balance,
        bankAccountBalance: data.accounts.bank.balance,
        returnsAccountBalance: data.accounts.returns.balance,
        recentTransactions: data.transactions.slice(0, 10).map(tx => ({
          type: tx.type,
          value: tx.value,
          name: tx.name,
          date: tx.date,
          account: tx.sourceAccountId
        }))
      };
      const res = await aiFinancialReportSummary(input);
      setAiSummary(res.summary);
    } catch (err) {
      console.error(err);
      setAiSummary("Failed to generate AI summary. Please try again.");
    } finally {
      setIsSummarizing(false);
    }
  };

  useEffect(() => {
    generateAiSummary();
  }, []);

  return (
    <div className="min-h-screen pb-20">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Button variant="ghost" className="text-white gap-2" onClick={() => router.push('/')}>
            <ArrowLeft size={18} />
            Back
          </Button>
          <h1 className="text-lg font-bold text-white">Financial Analytics</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground"><Share2 size={18} /></Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground"><Download size={18} /></Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-3xl col-span-2 space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-muted-foreground font-medium text-sm">Aggregated Net Worth</h3>
                <p className="text-3xl font-black text-white mt-1">{totalFunds.toLocaleString()} <span className="text-accent text-sm">LYD</span></p>
              </div>
              <div className="text-xs bg-white/5 px-3 py-1 rounded-full text-muted-foreground uppercase tracking-tighter">Est. Rate 1:6.80</div>
            </div>

            <div className="h-80 w-full">
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1D231A', border: '1px solid #ffffff20', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                    cursor={{ fill: '#ffffff05' }}
                  />
                  <Bar dataKey="balance" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-2 text-accent">
              <Brain size={20} />
              <h3 className="font-bold">AI Performance Summary</h3>
            </div>
            
            <div className="text-sm leading-relaxed text-muted-foreground h-full overflow-y-auto">
              {isSummarizing ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-white/5 rounded w-full" />
                  <div className="h-4 bg-white/5 rounded w-5/6" />
                  <div className="h-4 bg-white/5 rounded w-4/6" />
                </div>
              ) : (
                <p>{aiSummary || "Your financial data is currently being analyzed. Check back shortly for deep insights."}</p>
              )}
            </div>
            
            <Button 
              variant="outline" 
              className="w-full border-accent/20 text-accent hover:bg-accent/10" 
              onClick={generateAiSummary}
              disabled={isSummarizing}
            >
              Refresh Analysis
            </Button>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="text-xl font-bold text-white">Account Distribution</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {chartData.map((item) => (
              <div key={item.name} className="glass-card p-4 rounded-2xl flex flex-col justify-between">
                <span className="text-xs text-muted-foreground uppercase">{item.name}</span>
                <div className="mt-4">
                  <p className="text-lg font-black text-white">{item.originalBalance.toLocaleString()}</p>
                  <p className="text-[10px] font-bold" style={{ color: item.color }}>{item.currency}</p>
                </div>
                <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full" style={{ width: `${(item.balance / totalFunds) * 100}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}