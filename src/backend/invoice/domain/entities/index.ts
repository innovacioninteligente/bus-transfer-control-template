import { Timestamp } from "firebase-admin/firestore";

export interface Issuer {
  id?: string;
  taxId: string;
  name: string;
  address: string;
  city?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
  certificateSecretId: string;
}

export interface CustomerIdOtro {
  codigo_pais: string;
  id_type: "02" | "03" | "04" | "05" | "06"; // 02: VIES, 03: Passport...
  id: string;
}

export interface Customer {
  id?: string;
  taxId?: string; // NIF
  id_otro?: CustomerIdOtro;
  name: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
}

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // e.g., 0.21 for 21%
  impuesto?: "01" | "02" | "03" | "05"; // IVA, IPSI, IGIC, Otros
  calificacion_operacion?: "S1" | "S2" | "N1" | "N2";
  clave_regimen?: "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "14" | "15" | "17" | "18" | "19" | "20";
}

export class Invoice {
  id?: string;
  issuerId: string;
  customerId: string;
  customerName: string; // Denormalized for listing
  invoiceNumber: string;
  issueDate: Timestamp;
  dueDate: Timestamp;
  lines: InvoiceLine[];
  subtotal: number;
  totalTax: number;
  totalAmount: number;
  status: 'draft' | 'issued' | 'cancelled';
  verifactiId: string | null;
  qrCodeContent: string | null;
  aeatStatus: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'CANCELLATION_REJECTED' | null;
  invoiceType: 'F1' | 'F2' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'F3';
  // --- Rectification Fields ---
  tipo_rectificativa: 'S' | 'I' | null;
  facturas_rectificadas: { serie: string; numero: string; fecha_expedicion: string }[] | null;
  importe_rectificativa: { base_rectificada: number; cuota_rectificada: number } | null;
  issuer?: Issuer;
  customer?: Customer;


  constructor(
    props: Omit<Invoice, 'status' | 'issue' | 'cancel' | 'id' | 'verifactiId' | 'qrCodeContent' | 'aeatStatus' | 'tipo_rectificativa' | 'facturas_rectificadas' | 'importe_rectificativa'> & {
      id?: string,
      status?: 'draft' | 'issued' | 'cancelled',
      verifactiId?: string | null,
      qrCodeContent?: string | null,
      aeatStatus?: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'CANCELLATION_REJECTED' | null,
      tipo_rectificativa?: 'S' | 'I' | null,
      facturas_rectificadas?: { serie: string; numero: string; fecha_expedicion: string }[] | null,
      importe_rectificativa?: { base_rectificada: number; cuota_rectificada: number } | null
    }
  ) {
    this.id = props.id;
    this.issuerId = props.issuerId;
    this.customerId = props.customerId;
    this.customerName = props.customerName;
    this.invoiceNumber = props.invoiceNumber;
    this.issueDate = props.issueDate;
    this.dueDate = props.dueDate;
    this.lines = props.lines;
    this.subtotal = props.subtotal;
    this.totalTax = props.totalTax;
    this.totalAmount = props.totalAmount;
    this.status = props.status || 'draft';
    this.verifactiId = props.verifactiId || null;
    this.qrCodeContent = props.qrCodeContent || null;
    this.aeatStatus = props.aeatStatus || null;
    this.invoiceType = props.invoiceType || 'F1';
    // --- Rectification Fields ---
    this.tipo_rectificativa = props.tipo_rectificativa || null;
    this.facturas_rectificadas = props.facturas_rectificadas || null;
    this.importe_rectificativa = props.importe_rectificativa || null;
  }

  public issue(): void {
    if (this.status !== 'draft') {
      throw new Error("Only draft invoices can be issued.");
    }
    this.status = 'issued';
  }

  public cancel(): void {
    if (this.status !== 'issued') {
      throw new Error("Only issued invoices can be cancelled.");
    }
    this.status = 'cancelled';
  }
}

export class BillingRecord {
  id?: string;
  invoiceId: string;
  issuerId: string;
  recordType: 'creation' | 'cancellation' | 'modification';
  timestamp: Timestamp;
  previousRecordHash: string;
  currentRecordHash: string;
  electronicSignature: string;
  verifactuResponse: object | null;

  constructor(props: Omit<BillingRecord, 'id' | 'verifactuResponse'> & { id?: string, verifactuResponse?: object | null }) {
    this.id = props.id;
    this.invoiceId = props.invoiceId;
    this.issuerId = props.issuerId;
    this.recordType = props.recordType || 'creation';
    this.timestamp = props.timestamp;
    this.previousRecordHash = props.previousRecordHash;
    this.currentRecordHash = props.currentRecordHash;
    this.electronicSignature = props.electronicSignature;
    this.verifactuResponse = props.verifactuResponse || null;
  }
}
