import type { BillingRecord, Invoice } from './entities';

export interface InvoiceRepository {
  findLastBillingRecord(issuerId: string): Promise<{ hash: string } | null>;
  saveInvoiceAndBillingRecord(invoice: Invoice, record: BillingRecord): Promise<{invoiceId: string; recordId: string}>;
}

export interface HashingService {
  generate(data: string): Promise<string>;
}

export interface SigningService {
  sign(data: string): Promise<string>;
}
