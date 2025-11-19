import type { Timestamp } from "firebase/firestore";

export interface Issuer {
  id?: string;
  taxId: string;
  name: string;
  address: string;
  certificateSecretId: string;
}

export interface Customer {
  id?: string;
  taxId: string;
  name: string;
  email: string;
}

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // e.g., 0.21 for 21%
}

export interface Invoice {
  id?: string;
  issuerId: string;
  customerId: string;
  invoiceNumber: string;
  issueDate: Timestamp;
  dueDate: Timestamp;
  lines: InvoiceLine[];
  subtotal: number;
  totalTax: number;
  totalAmount: number;
  status: 'draft' | 'issued' | 'cancelled';
  verifactiId?: string;
  qrCodeContent?: string;
  aeatStatus?: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export interface BillingRecord {
  id?: string;
  invoiceId: string;
  issuerId: string;
  recordType: 'creation' | 'cancellation';
  timestamp: Timestamp;
  previousRecordHash: string;
  currentRecordHash: string;
  electronicSignature: string;
  verifactuResponse?: object;
}
