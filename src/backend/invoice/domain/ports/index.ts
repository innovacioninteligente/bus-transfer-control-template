import type { BillingRecord, Customer, Invoice, Issuer } from '../entities';

export interface InvoiceRepository {
  findInvoiceById(invoiceId: string): Promise<Invoice | null>;
  findAllInvoices(): Promise<Invoice[]>;
  findLastBillingRecord(issuerId: string): Promise<BillingRecord | null>;
  saveInvoiceAndBillingRecord(invoice: Invoice, record: BillingRecord): Promise<{ invoiceId: string; recordId: string }>;
  saveCancellation(invoice: Invoice, record: BillingRecord): Promise<{ invoiceId: string; recordId: string }>;
  updateAeatStatus(invoiceId: string, status: Invoice['aeatStatus']): Promise<void>;
  // Methods to fetch related data for PDF generation
  findIssuerById(issuerId: string): Promise<Issuer | null>;
  findCustomerById(customerId: string): Promise<Customer | null>;
  findAllBillingRecords(issuerId: string): Promise<BillingRecord[]>;
}

// Hashing is now a local utility, not a port
// export interface HashingService {
//   generate(data: string): Promise<string>;
// }

// Signing is now handled by Verifacti, so this port is no longer needed for creation
export interface SigningService {
  sign(data: string): Promise<string>;
}
