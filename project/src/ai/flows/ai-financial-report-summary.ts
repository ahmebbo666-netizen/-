'use server';
/**
 * @fileOverview An AI agent that generates a concise summary of financial performance.
 *
 * - aiFinancialReportSummary - A function that handles generating a financial report summary.
 * - AiFinancialReportSummaryInput - The input type for the aiFinancialReportSummary function.
 * - AiFinancialReportSummaryOutput - The return type for the aiFinancialReportSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiFinancialReportSummaryInputSchema = z.object({
  totalFunds: z.number().describe('Total funds across all accounts.'),
  capitalAccountBalance: z.number().describe('Current balance of the Capital account.'),
  dollarAccountBalance: z.number().describe('Current balance of the Dollar account.'),
  ordersAccountBalance: z.number().describe('Current balance of the Orders account.'),
  bankAccountBalance: z.number().describe('Current balance of the Bank account.'),
  returnsAccountBalance: z.number().describe('Current balance of the Returns account.'),
  recentTransactions: z.array(
    z.object({
      type: z.string().describe('Type of transaction (e.g., "add_fund", "expense", "buy_dollar").'),
      value: z.number().describe('Value of the transaction.'),
      name: z.string().describe('Name or description of the transaction.'),
      date: z.string().describe('Date of the transaction in ISO format.'),
      account: z.string().describe('Account where the transaction occurred.'),
    })
  ).describe('A list of recent significant transactions.'),
});
export type AiFinancialReportSummaryInput = z.infer<typeof AiFinancialReportSummaryInputSchema>;

const AiFinancialReportSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise, human-readable summary of financial performance, highlighting key trends, significant movements, and personalized insights.'),
});
export type AiFinancialReportSummaryOutput = z.infer<typeof AiFinancialReportSummaryOutputSchema>;

export async function aiFinancialReportSummary(input: AiFinancialReportSummaryInput): Promise<AiFinancialReportSummaryOutput> {
  return aiFinancialReportSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiFinancialReportSummaryPrompt',
  input: { schema: AiFinancialReportSummaryInputSchema },
  output: { schema: AiFinancialReportSummaryOutputSchema },
  prompt: `You are a highly skilled financial analyst. Your task is to review the provided financial report data and generate a concise, human-readable summary of the financial performance.

Highlight key trends, significant movements, and personalized insights across all accounts. The summary should be easy to understand for a financial manager who needs to quickly grasp their financial health and make informed decisions.

Consider the following data:

Total Funds: {{{totalFunds}}}
Capital Account Balance: {{{capitalAccountBalance}}}
Dollar Account Balance: {{{dollarAccountBalance}}}
Orders Account Balance: {{{ordersAccountBalance}}}
Bank Account Balance: {{{bankAccountBalance}}}
Returns Account Balance: {{{returnsAccountBalance}}}

Recent Transactions:
{{#if recentTransactions}}
{{#each recentTransactions}}
- Account: {{this.account}}, Type: {{this.type}}, Value: {{this.value}}, Name: {{this.name}}, Date: {{this.date}}
{{/each}}
{{else}}
No recent transactions to report.
{{/if}}

Based on this information, provide your summary:`,
});

const aiFinancialReportSummaryFlow = ai.defineFlow(
  {
    name: 'aiFinancialReportSummaryFlow',
    inputSchema: AiFinancialReportSummaryInputSchema,
    outputSchema: AiFinancialReportSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
