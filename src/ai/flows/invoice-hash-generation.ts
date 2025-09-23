'use server';

/**
 * @fileOverview A flow to calculate invoice totals and generate a SHA-256 hash for Veri*factu compliance.
 *
 * - generateInvoiceHash - A function that takes invoice data and returns the calculated totals and SHA-256 hash.
 * - InvoiceHashInput - The input type for the generateInvoiceHash function.
 * - InvoiceHashOutput - The return type for the generateInvoiceHash function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateSha256Hash } from '@/services/hashService';

const InvoiceLineSchema = z.object({
  description: z.string().describe('Description of the invoice line item'),
  quantity: z.number().describe('Quantity of the item'),
  unitPrice: z.number().describe('Price per unit'),
  taxRate: z.number().describe('Tax rate for the item (e.g., 0.21 for 21%)'),
});

const InvoiceHashInputSchema = z.object({
  issuerId: z.string().describe('The ID of the invoice issuer'),
  invoiceNumber: z.string().describe('The invoice number'),
  issueDate: z.string().describe('The issue date of the invoice (YYYY-MM-DD)'),
  lines: z.array(InvoiceLineSchema).describe('Array of invoice line items'),
  previousRecordHash: z.string().describe('The SHA-256 hash of the previous billing record'),
});

export type InvoiceHashInput = z.infer<typeof InvoiceHashInputSchema>;

const InvoiceHashOutputSchema = z.object({
  subtotal: z.number().describe('The subtotal of the invoice'),
  totalTax: z.number().describe('The total tax amount for the invoice'),
  totalAmount: z.number().describe('The total amount of the invoice'),
  currentRecordHash: z.string().describe('The SHA-256 hash of the current billing record'),
});

export type InvoiceHashOutput = z.infer<typeof InvoiceHashOutputSchema>;


export async function generateInvoiceHash(input: InvoiceHashInput): Promise<InvoiceHashOutput> {
  return invoiceHashFlow(input);
}

const invoiceHashFlow = ai.defineFlow(
  {
    name: 'invoiceHashFlow',
    inputSchema: InvoiceHashInputSchema,
    outputSchema: InvoiceHashOutputSchema,
  },
  async input => {
    const subtotal = input.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice, 0);
    const totalTax = input.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice * line.taxRate, 0);
    const totalAmount = subtotal + totalTax;

    // Create data string for hashing
    const dataToHash = `${input.issuerId}${input.invoiceNumber}${input.issueDate}${totalAmount}${input.previousRecordHash}`;
    const currentRecordHash = await generateSha256Hash(dataToHash);

    return {
      subtotal,
      totalTax,
      totalAmount,
      currentRecordHash,
    };
  }
);
