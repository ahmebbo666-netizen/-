'use server';
/**
 * @fileOverview An AI agent for categorizing financial transactions and providing insights.
 *
 * - categorizeTransaction - A function that handles the transaction categorization process.
 * - TransactionCategorizationInput - The input type for the categorizeTransaction function.
 * - TransactionCategorizationOutput - The return type for the categorizeTransaction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TransactionCategorizationInputSchema = z.object({
  name: z.string().describe('The name or title of the transaction.'),
  note: z.string().optional().describe('An optional note or description for the transaction.'),
});
export type TransactionCategorizationInput = z.infer<typeof TransactionCategorizationInputSchema>;

const TransactionCategorizationOutputSchema = z.object({
  suggestedCategory: z.string().describe('A suggested category for the transaction (e.g., "Food & Dining", "Income", "Housing").'),
  insight: z.string().describe('A brief explanatory insight about the nature or significance of the transaction.'),
});
export type TransactionCategorizationOutput = z.infer<typeof TransactionCategorizationOutputSchema>;

export async function categorizeTransaction(
  input: TransactionCategorizationInput
): Promise<TransactionCategorizationOutput> {
  return aiTransactionCategorizationAndInsightFlow(input);
}

const transactionCategorizationPrompt = ai.definePrompt({
  name: 'transactionCategorizationPrompt',
  input: { schema: TransactionCategorizationInputSchema },
  output: { schema: TransactionCategorizationOutputSchema },
  prompt: `You are an expert financial assistant. Your task is to analyze a transaction's name and notes, then suggest a category and provide a brief insight.

Transaction Name: {{{name}}}
Note: {{{note}}}

Consider common financial categories such as "Food & Dining", "Utilities", "Transportation", "Entertainment", "Shopping", "Income", "Housing", "Healthcare", "Education", "Investments", "Debt Payments", "Personal Care", "Travel", "Gifts", "Business Expenses", etc. If a note is provided, use it to refine your categorization and insight.

Example Output:
{
  "suggestedCategory": "Food & Dining",
  "insight": "This appears to be a routine expense for a meal or drink."
}

Provide the output in JSON format.`,
});

const aiTransactionCategorizationAndInsightFlow = ai.defineFlow(
  {
    name: 'aiTransactionCategorizationAndInsightFlow',
    inputSchema: TransactionCategorizationInputSchema,
    outputSchema: TransactionCategorizationOutputSchema,
  },
  async (input) => {
    const { output } = await transactionCategorizationPrompt(input);
    return output!;
  }
);
