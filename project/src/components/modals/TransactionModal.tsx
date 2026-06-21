
"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinance } from '@/context/FinanceContext';
import { AccountId, TransactionType } from '@/types/finance';
import { categorizeTransaction } from '@/ai/flows/ai-transaction-categorization-and-insight';
import { Info, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountId: AccountId;
}

export const TransactionModal = ({ isOpen, onClose, accountId }: TransactionModalProps) => {
  const { addTransaction } = useFinance();
  const [type, setType] = useState<TransactionType>('add_fund');
  const [value, setValue] = useState<string>('');
  const [exchangeRate, setExchangeRate] = useState<string>('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (accountId === 'capital') setType('add_fund');
      else if (accountId === 'dollar') setType('buy_card');
      else if (accountId === 'orders') setType('buy_order');
      else if (accountId === 'returns') setType('add_fund');
      else if (accountId === 'bank') setType('add_fund');
      
      setValue('');
      setExchangeRate('');
      setName('');
      setNote('');
      setIsSubmitting(false);
    }
  }, [accountId, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    let aiResult = { suggestedCategory: 'عام', insight: '' };
    
    try {
      const res = await categorizeTransaction({ name, note });
      aiResult = res;
    } catch (err) {
      console.error("AI Categorization failed", err);
    }

    const numericValue = parseFloat(value);
    const numericRate = parseFloat(exchangeRate) || 0;
    
    const needsResult = type === 'buy_dollar' || type === 'buy_order';
    const resultValue = needsResult ? numericValue * numericRate : undefined;

    // تحديد الحساب المستهدف للعمليات المرتبطة
    let targetAccountId: AccountId | undefined = undefined;
    if (type === 'buy_dollar') targetAccountId = 'dollar';
    if (type === 'buy_card') targetAccountId = 'orders';
    if (type === 'move_to_capital') targetAccountId = 'capital';

    addTransaction({
      type,
      sourceAccountId: accountId,
      targetAccountId: targetAccountId,
      value: numericValue,
      exchangeRate: needsResult ? numericRate : undefined,
      resultValue: resultValue,
      name,
      note,
      category: aiResult.suggestedCategory,
      aiInsight: aiResult.insight,
    });

    setIsSubmitting(false);
    onClose();
  };

  const calculatedResult = parseFloat(value) * parseFloat(exchangeRate);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isSubmitting && onClose()}>
      <DialogContent className="bg-white dark:bg-zinc-900 border-border/50 w-[92vw] max-w-[420px] rounded-[2rem] p-0 overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        <DialogHeader className="p-5 border-b border-border/50">
          <DialogTitle className="text-xl font-black text-foreground text-center">عملية جديدة</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="flex-1 px-5 py-4">
          <form id="transaction-form" onSubmit={handleSubmit} className="space-y-6 pb-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Info size={12} className="text-primary" />
                نوع العملية
              </Label>
              <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
                <SelectTrigger className="bg-slate-50 dark:bg-zinc-800 border-border/50 h-12 rounded-xl text-sm font-bold">
                  <SelectValue placeholder="اختر النوع" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {accountId === 'capital' && (
                    <>
                      <SelectItem value="add_fund" className="font-bold">إيداع رأس مال</SelectItem>
                      <SelectItem value="expense" className="font-bold">مصروفات إدارية</SelectItem>
                      <SelectItem value="buy_dollar" className="font-bold text-primary">شراء دولار (USD)</SelectItem>
                    </>
                  )}
                  {accountId === 'dollar' && (
                    <>
                      <SelectItem value="buy_card" className="font-bold">شراء كروت شحن (للطلبيات)</SelectItem>
                      <SelectItem value="expense" className="font-bold">مصروفات دولار</SelectItem>
                    </>
                  )}
                  {accountId === 'orders' && (
                    <>
                      <SelectItem value="buy_order" className="font-bold">دفع طلبية</SelectItem>
                    </>
                  )}
                  {accountId === 'returns' && (
                    <>
                      <SelectItem value="add_fund" className="font-bold">إيداع عوائد</SelectItem>
                      <SelectItem value="move_to_capital" className="font-bold">تحويل لرأس المال</SelectItem>
                    </>
                  )}
                  {accountId === 'bank' && (
                    <>
                      <SelectItem value="add_fund" className="font-bold">إيداع مصرفي</SelectItem>
                      <SelectItem value="expense" className="font-bold">سحب نقدي</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-muted-foreground uppercase">
                  القيمة ({accountId === 'dollar' || accountId === 'orders' ? 'USD' : 'LYD'})
                </Label>
                <Input 
                  type="number" 
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="bg-slate-50 dark:bg-zinc-800 border-border/50 h-12 rounded-xl text-lg font-black text-center"
                />
              </div>
              
              {(type === 'buy_dollar' || type === 'buy_order') && (
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-primary uppercase">سعر الصرف</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="7.50"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(e.target.value)}
                    className="bg-primary/5 border-primary/20 h-12 rounded-xl text-lg font-black text-center text-primary"
                  />
                </div>
              )}
            </div>

            {(type === 'buy_dollar' || type === 'buy_order') && !isNaN(calculatedResult) && value !== '' && exchangeRate !== '' && (
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-center space-y-1">
                <p className="text-[10px] font-black text-primary uppercase">الإجمالي بالدينار</p>
                <div className="text-2xl font-black text-primary number-font">
                  {calculatedResult.toLocaleString()} LYD
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-muted-foreground uppercase">اسم العملية</Label>
                <Input 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-slate-50 dark:bg-zinc-800 border-border/50 h-12 rounded-xl text-sm font-bold"
                  placeholder="مثال: طلبية من الخارج"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black text-muted-foreground uppercase">ملاحظات</Label>
                <Input 
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="bg-slate-50 dark:bg-zinc-800 border-border/50 h-12 rounded-xl text-sm"
                  placeholder="تفاصيل إضافية..."
                />
              </div>
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="p-5 border-t border-border/50 flex flex-row gap-3 bg-slate-50/50 dark:bg-zinc-900/50">
          <Button 
            type="button" 
            variant="ghost" 
            disabled={isSubmitting}
            onClick={onClose} 
            className="font-bold rounded-xl h-12 text-sm flex-1"
          >
            إلغاء
          </Button>
          <Button 
            form="transaction-form"
            type="submit" 
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl shadow-lg shadow-primary/20 text-sm flex-[2]"
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : 'تأكيد الحفظ'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
