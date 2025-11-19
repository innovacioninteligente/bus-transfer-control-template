import type { InvoiceLine, Issuer, Customer } from "@/types";
import { Timestamp } from "firebase/firestore";

export { type InvoiceLine, type Issuer, type Customer };

export class Invoice {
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

  constructor(
    props: Omit<Invoice, 'status' | 'id'> & { id?: string }
  ) {
    this.id = props.id;
    this.issuerId = props.issuerId;
    this.customerId = props.customerId;
    this.invoiceNumber = props.invoiceNumber;
    this.issueDate = props.issueDate;
    this.dueDate = props.dueDate;
    this.lines = props.lines;
    this.subtotal = props.subtotal;
    this.totalTax = props.totalTax;
    this.totalAmount = props.totalAmount;
    this.status = 'draft';
    this.verifactiId = props.verifactiId;
    this.qrCodeContent = props.qrCodeContent;
    this.aeatStatus = props.aeatStatus;
  }

  public issue(): void {
    if (this.status !== 'draft') {
      throw new Error("Only draft invoices can be issued.");
    }
    this.status = 'issued';
  }
}

export class BillingRecord {
  id?: string;
  invoiceId: string;
  issuerId: string;
  recordType: 'creation' | 'cancellation';
  timestamp: Timestamp;
  previousRecordHash: string;
  currentRecordHash: string;
  electronicSignature: string;
  verifactuResponse?: object;

  constructor(props: Omit<BillingRecord, 'id'> & { id?: string }) {
    this.id = props.id;
    this.invoiceId = props.invoiceId;
    this.issuerId = props.issuerId;
    this.recordType = 'creation';
    this.timestamp = props.timestamp;
    this.previousRecordHash = props.previousRecordHash;
    this.currentRecordHash = props.currentRecordHash;
    this.electronicSignature = props.electronicSignature;
    this.verifactuResponse = props.verifactuResponse;
  }
}
