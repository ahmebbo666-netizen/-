
"use client";

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFinance } from '@/context/FinanceContext';
import { AccountId } from '@/types/finance';
import { Button } from '@/components/ui/button';
import { 
  Plus, ArrowRight, Search, Trash2, Copy, Wallet, 
  History, AlertCircle, ArrowDownLeft, 
  ArrowUpRight as ArrowUpRightIcon, CheckCircle2, Timer, PieChart, TrendingUp, ClipboardList
} from 'lucide-react';
import { TransactionModal } from '@/components/modals/TransactionModal';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function AccountDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as AccountId;
  const { data, deleteTransaction, convertToReturns } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isOrdersRegistryOpen, setIsOrdersRegistryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [returnConfirmId, setReturnConfirmId] = useState<string | null>(null);

  const account = data.accounts[id];
  if (!account) return <div className="p-20 text-center font-bold">الحساب غير موجود</div>;

  const transactions = data.transactions.filter(t => t.sourceAccountId === id || t.targetAccountId === id);
  
  const filteredTransactions = transactions.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    (t.note && t.note.toLowerCase().includes(search.toLowerCase()))
  );

  // إحصائيات خاصة بحساب الطلبيات
  const orderStats = useMemo(() => {
    if (id !== 'orders') return null;
    const orders = transactions.filter(t => t.type === 'buy_order');
    const converted = orders.filter(o => o.isConvertedToReturns);
    const pending = orders.filter(o => !o.isConvertedToReturns);

    return {
      totalLYDConverted: converted.reduce((sum, o) => sum + (o.resultValue || 0), 0),
      totalLYDPending: pending.reduce((sum, o) => sum + (o.resultValue || 0), 0),
      countConverted: converted.length,
      countPending: pending.length,
      ordersList: orders,
    };
  }, [id, transactions]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "تم نسخ النص بنجاح" });
  };

  const getAccountNameShort = (accId: string) => {
    return data.accounts[accId as AccountId]?.name.split(' (')[0] || accId;
  };

  return (
    <div className="min-h-screen pb-24 bg-slate-50 dark:bg-zinc-950">
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Button variant="ghost" className="text-foreground gap-2 font-bold px-2" onClick={() => router.push('/')}>
            <ArrowRight size={20} />
            <span className="hidden sm:inline">العودة</span>
          </Button>
          <div className="flex flex-col items-center">
            <h1 className="text-lg font-black text-foreground">{account.name}</h1>
          </div>
          <div className="flex gap-2">
            {id === 'orders' && (
              <Button 
                variant="outline" 
                className="h-10 rounded-xl gap-2 font-bold px-3 border-emerald-500/20 text-emerald-600 bg-emerald-50/50 dark:bg-emerald-500/10" 
                onClick={() => setIsOrdersRegistryOpen(true)}
              >
                <ClipboardList size={18} />
                <span className="hidden sm:inline">سجل الطلبيات</span>
              </Button>
            )}
            <Button variant="outline" className="h-10 rounded-xl gap-2 font-bold px-3 border-primary/20 text-primary" onClick={() => setIsLogOpen(true)}>
              <History size={18} />
              <span className="hidden sm:inline">سجل العمليات</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-10">
        {/* بطاقة الحساب الرئيسية */}
        <section className="bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-border/50 p-8 md:p-12 flex flex-col items-center relative premium-shadow overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center border-2 shadow-xl mb-6"
               style={{ backgroundColor: `${account.color}10`, borderColor: `${account.color}30`, color: account.color }}>
            <Wallet size={36} strokeWidth={1.5} />
          </div>
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest block">الرصيد المتاح حالياً</span>
            <div className="flex flex-col items-center">
              <span className="text-5xl md:text-7xl font-black text-foreground number-font tracking-tighter">
                {account.balance.toLocaleString('en-US', { minimumFractionDigits: 0 })}
              </span>
              <span className="text-sm font-black mt-3 bg-muted px-6 py-1.5 rounded-full border border-border/50" style={{ color: account.color }}>
                {account.currency === 'USD' ? 'دولار أمريكي (USD)' : 'دينار ليبي (LYD)'}
              </span>
            </div>
          </div>
          
          <Button 
            className="mt-10 bg-primary hover:bg-primary/90 text-white font-black h-16 px-12 rounded-2xl shadow-2xl shadow-primary/30 gap-3 text-xl w-full sm:w-auto"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={28} />
            عملية جديدة
          </Button>
        </section>

        {/* لوحة الإحصائيات الخاصة بالطلبيات */}
        {orderStats && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-[2rem] space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">المحول للعوائد</span>
                <CheckCircle2 size={20} className="text-emerald-500" />
              </div>
              <p className="text-2xl font-black number-font text-emerald-700">{orderStats.totalLYDConverted.toLocaleString()} <span className="text-xs">LYD</span></p>
              <p className="text-[10px] font-bold text-emerald-600/70">عدد الطلبيات: {orderStats.countConverted}</p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-[2rem] space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">بانتظار التحويل</span>
                <Timer size={20} className="text-amber-500" />
              </div>
              <p className="text-2xl font-black number-font text-amber-700">{orderStats.totalLYDPending.toLocaleString()} <span className="text-xs">LYD</span></p>
              <p className="text-[10px] font-bold text-amber-600/70">عدد الطلبيات: {orderStats.countPending}</p>
            </div>

            <div className="bg-slate-100 dark:bg-zinc-800/50 p-6 rounded-[2rem] flex flex-col justify-center">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">إجمالي الطلبيات</span>
              <p className="text-2xl font-black number-font text-foreground">{orderStats.countConverted + orderStats.countPending}</p>
            </div>

            <div className="bg-slate-100 dark:bg-zinc-800/50 p-6 rounded-[2rem] flex flex-col justify-center">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">نسبة الإنجاز</span>
              <p className="text-2xl font-black number-font text-foreground">
                {Math.round((orderStats.countConverted / (orderStats.countConverted + orderStats.countPending || 1)) * 100)}%
              </p>
            </div>
          </section>
        )}

        {/* قائمة العمليات */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center px-2">
            <h2 className="text-2xl font-black text-foreground tracking-tight">
              {id === 'orders' ? 'سجل الطلبيات والمتابعة' : 'العمليات الأخيرة'}
            </h2>
            <div className="relative w-full sm:w-80">
              <Search size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="بحث في السجل..." 
                className="pr-12 bg-white dark:bg-zinc-900 border-border/50 h-14 rounded-2xl text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-32 bg-white dark:bg-zinc-900 border border-dashed border-border/50 rounded-[2.5rem] text-muted-foreground">
                <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
                <p className="text-xl font-medium">لا توجد سجلات</p>
              </div>
            ) : (
              filteredTransactions.map((tx) => {
                const isTarget = tx.targetAccountId === id;
                const sourceName = getAccountNameShort(tx.sourceAccountId);
                const targetName = tx.targetAccountId ? getAccountNameShort(tx.targetAccountId) : '';

                let displayVal = tx.value;
                if ((tx.type === 'buy_dollar' || tx.type === 'buy_order') && id === 'capital' && tx.resultValue) {
                  displayVal = tx.resultValue;
                }

                return (
                  <div key={tx.id} className="bg-white dark:bg-zinc-900 border border-border/50 rounded-[2.5rem] p-6 md:p-8 hover:shadow-xl transition-all group relative overflow-hidden">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      <div className="flex gap-6 items-start">
                        <div className={cn(
                          "w-16 h-16 rounded-3xl flex-shrink-0 flex items-center justify-center text-3xl shadow-sm border",
                          isTarget ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                        )}>
                          {isTarget ? <ArrowDownLeft size={32} /> : <ArrowUpRightIcon size={32} />}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h4 className="text-2xl md:text-3xl font-black text-foreground leading-tight">{tx.name}</h4>
                            {tx.type === 'buy_order' && id === 'orders' && (
                              <Badge className={cn(
                                "rounded-full px-3 py-1 font-black text-[10px]",
                                tx.isConvertedToReturns 
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              )} variant="outline">
                                {tx.isConvertedToReturns ? "✅ تم التحويل" : "⏳ بانتظار التحويل"}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-3">
                            <span className={cn(
                              "text-[10px] px-3 py-1 rounded-lg font-black uppercase tracking-widest border",
                              isTarget ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/5 text-rose-500 border-rose-500/20'
                            )}>
                              {isTarget ? (tx.sourceAccountId === id ? "إضافة مباشرة" : `استلام من ${sourceName}`) : (tx.targetAccountId ? `تحويل إلى ${targetName}` : "خصم مباشر")}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-bold">
                              {new Date(tx.date).toLocaleString('ar-LY', { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          </div>

                          {id === 'orders' && tx.type === 'buy_order' && (
                            <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl border border-border/50">
                              <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase">سعر الصرف</p>
                                <p className="text-lg font-black number-font">{tx.exchangeRate}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase">الناتج بالدينار</p>
                                <p className="text-lg font-black number-font text-primary">{tx.resultValue?.toLocaleString()} LYD</p>
                              </div>
                            </div>
                          )}

                          {tx.note && <p className="text-lg text-muted-foreground/80 italic mt-2">"{tx.note}"</p>}
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between md:justify-end gap-6 md:gap-12 border-t md:border-0 pt-6 md:pt-0">
                        <div className="text-right">
                          <div className={cn(
                            "text-4xl md:text-5xl font-black number-font flex items-center gap-2",
                            isTarget ? 'text-emerald-500' : 'text-rose-500'
                          )}>
                            {isTarget ? '+' : '-'}{displayVal.toLocaleString()}
                            <span className="text-lg opacity-50 font-black">{account.currency}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-3 w-full sm:w-auto">
                          {tx.type === 'buy_order' && !tx.isConvertedToReturns && id === 'orders' && (
                            <Button 
                              className="h-14 rounded-2xl bg-emerald-500 text-white hover:bg-emerald-600 gap-2 font-black text-lg px-8 shadow-xl shadow-emerald-500/20"
                              onClick={() => setReturnConfirmId(tx.id)}
                            >
                              <TrendingUp size={20} />
                              إرسال للعوائد
                            </Button>
                          )}
                          <div className="flex gap-2">
                            <Button variant="outline" size="icon" className="h-14 w-14 text-muted-foreground hover:text-primary rounded-2xl border-2 flex-1 sm:flex-none" onClick={() => copyToClipboard(`${tx.name}: ${displayVal} ${account.currency}`)}>
                              <Copy size={24} />
                            </Button>
                            <Button variant="outline" size="icon" className="h-14 w-14 text-destructive hover:bg-destructive/10 rounded-2xl border-2 flex-1 sm:flex-none" onClick={() => setDeleteConfirmId(tx.id)}>
                              <Trash2 size={24} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* سجل العمليات المختصر (Sheet) */}
      <Sheet open={isLogOpen} onOpenChange={setIsLogOpen}>
        <SheetContent side="bottom" className="h-[90vh] rounded-t-[3.5rem] px-0 pt-10 pb-0 flex flex-col border-t-4 border-primary/20">
          <SheetHeader className="px-8 mb-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                  <History size={24} />
                </div>
                <SheetTitle className="text-2xl font-black">المراجعة السريعة للسجل</SheetTitle>
              </div>
              <div className="relative flex-1 max-w-sm">
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="بحث سريع..." 
                  className="h-12 pr-10 rounded-2xl bg-muted/50 border-0"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </SheetHeader>
          
          <ScrollArea className="flex-1 px-8 pb-10">
            <div className="space-y-2">
              {filteredTransactions.map((tx) => {
                const isTarget = tx.targetAccountId === id;
                const sourceName = getAccountNameShort(tx.sourceAccountId);
                const targetName = tx.targetAccountId ? getAccountNameShort(tx.targetAccountId) : '';
                
                let dVal = tx.value;
                if ((tx.type === 'buy_dollar' || tx.type === 'buy_order') && id === 'capital') dVal = tx.resultValue || tx.value;

                return (
                  <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-800/40 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black transition-transform group-hover:scale-110",
                        isTarget ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      )}>
                        {isTarget ? '+' : '-'}
                      </div>
                      <div>
                        <p className="font-black text-foreground text-sm leading-none mb-1">
                          {isTarget ? (tx.sourceAccountId === id ? "إضافة مباشرة" : `استلام من ${sourceName}`) : (tx.targetAccountId ? `تحويل إلى ${targetName}` : "خصم مباشر")}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-2">
                          <span className="text-foreground/70">{tx.name}</span>
                          <span className="w-1 h-1 rounded-full bg-border" />
                          <span>{new Date(tx.date).toLocaleDateString('ar-LY')}</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className={cn(
                        "text-lg font-black number-font",
                        isTarget ? 'text-emerald-500' : 'text-rose-500'
                      )}>
                        {isTarget ? '+' : '-'}{dVal.toLocaleString()} <span className="text-[10px] opacity-60">{account.currency}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* سجل الطلبيات المتخصص (Sheet) */}
      <Sheet open={isOrdersRegistryOpen} onOpenChange={setIsOrdersRegistryOpen}>
        <SheetContent side="bottom" className="h-[95vh] rounded-t-[3.5rem] px-0 pt-10 pb-0 flex flex-col border-t-4 border-emerald-500/20">
          <SheetHeader className="px-8 mb-4">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
                    <ClipboardList size={24} />
                  </div>
                  <SheetTitle className="text-2xl font-black">سجل الطلبيات والمتابعة</SheetTitle>
                </div>
                <div className="relative flex-1 max-w-sm hidden sm:block">
                  <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input 
                    placeholder="بحث في الطلبيات..." 
                    className="h-12 pr-10 rounded-2xl bg-muted/50 border-0"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* إحصائيات السجل */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-[10px]">🟢</div>
                    <span className="text-xs font-black text-emerald-700">المحول للعوائد</span>
                  </div>
                  <p className="text-xl font-black number-font text-emerald-700">{orderStats?.totalLYDConverted.toLocaleString()} <span className="text-[10px]">LYD</span></p>
                </div>
                <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center text-[10px]">🔴</div>
                    <span className="text-xs font-black text-rose-700">بانتظار التحويل</span>
                  </div>
                  <p className="text-xl font-black number-font text-rose-700">{orderStats?.totalLYDPending.toLocaleString()} <span className="text-[10px]">LYD</span></p>
                </div>
              </div>
            </div>
          </SheetHeader>
          
          <ScrollArea className="flex-1 px-8 pb-10 mt-6">
            <div className="space-y-3">
              <div className="hidden lg:grid grid-cols-6 gap-4 px-4 py-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border/50">
                <span className="col-span-1 text-right">الاسم</span>
                <span>نوع العملية</span>
                <span>قيمة الدولار</span>
                <span>الناتج بالدينار</span>
                <span>الحالة</span>
                <span className="text-left">التاريخ</span>
              </div>
              
              {orderStats?.ordersList
                .filter(tx => tx.name.toLowerCase().includes(search.toLowerCase()))
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((tx) => (
                <div key={tx.id} className="flex flex-col lg:grid lg:grid-cols-6 items-center gap-2 lg:gap-4 p-4 bg-slate-50 dark:bg-zinc-800/40 rounded-2xl border border-transparent hover:border-emerald-500/20 transition-all group">
                  <div className="flex items-center gap-3 w-full lg:w-auto lg:col-span-1">
                    <span className="font-black text-foreground text-sm lg:text-base">{tx.name}</span>
                  </div>
                  
                  <div className="w-full lg:w-auto text-[10px] font-bold text-muted-foreground lg:text-sm">
                    {tx.type === 'buy_order' ? 'شراء طلبية' : tx.type}
                  </div>
                  
                  <div className="w-full lg:w-auto font-black text-sm lg:text-base number-font text-foreground/80">
                    {tx.value.toLocaleString()} <span className="text-[10px]">$</span>
                  </div>
                  
                  <div className="w-full lg:w-auto font-black text-sm lg:text-base number-font text-primary">
                    {tx.resultValue?.toLocaleString()} <span className="text-[10px]">LYD</span>
                  </div>
                  
                  <div className="w-full lg:w-auto">
                    {tx.isConvertedToReturns ? (
                      <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 w-fit">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        🟢 محول
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[10px] font-black text-rose-600 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 w-fit">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        🔴 غير محول
                      </span>
                    )}
                  </div>

                  <div className="w-full lg:w-auto text-left">
                    <p className="text-[10px] text-muted-foreground font-bold">
                      {new Date(tx.date).toLocaleDateString('ar-LY')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} accountId={id} />

      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="rounded-[2.5rem] p-8 border-2">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-center">تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-center py-4">
              هل أنت متأكد من حذف هذه العملية؟ سيتم تعديل الأرصدة في جميع الحسابات المرتبطة تلقائياً.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-3">
            <AlertDialogCancel className="h-14 rounded-2xl text-lg font-bold w-full sm:w-auto">إلغاء</AlertDialogCancel>
            <AlertDialogAction 
              className="h-14 rounded-2xl bg-rose-500 text-white hover:bg-rose-600 text-lg font-black w-full sm:w-auto border-0"
              onClick={() => {
                if (deleteConfirmId) deleteTransaction(deleteConfirmId);
                setDeleteConfirmId(null);
              }}
            >
              حذف العملية
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!returnConfirmId} onOpenChange={() => setReturnConfirmId(null)}>
        <AlertDialogContent className="rounded-[2.5rem] p-8 border-2 border-emerald-500/20">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-center text-emerald-600">تحويل إلى العوائد</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-center py-4">
              سيتم إضافة قيمة الدينار (LYD) الناتجة من هذه الطلبية إلى حساب العوائد الرسمي. هل تريد الاستمرار؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-3">
            <AlertDialogCancel className="h-14 rounded-2xl text-lg font-bold w-full sm:w-auto">إلغاء</AlertDialogCancel>
            <AlertDialogAction 
              className="h-14 rounded-2xl bg-emerald-500 text-white hover:bg-emerald-600 text-lg font-black w-full sm:w-auto border-0"
              onClick={() => {
                if (returnConfirmId) convertToReturns(returnConfirmId);
                setReturnConfirmId(null);
              }}
            >
              تأكيد التحويل
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
