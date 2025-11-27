import { Invoice, BillingRecord, type InvoiceLine, type Issuer, type Customer } from '@/backend/invoice/domain/entities';
import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { generateSha256Hash } from '@/lib/hash';
import { Timestamp } from 'firebase-admin/firestore';
import { invoiceToVerifactiJSON } from '@/backend/invoice/infrastructure/services/verifacti.mapper';
import { sendToVerifacti } from '@/backend/invoice/infrastructure/services/verifacti.service';

export interface CreateInvoiceData {
  issuer: Omit<Issuer, 'id' | 'certificateSecretId'>;
  customer: Customer;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  lines: InvoiceLine[];
  issuerId: string;
  customerId: string;
  invoiceType: 'F1' | 'F2' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'F3';
  // --- Rectification Fields ---
  tipo_rectificativa?: 'S' | 'I' | null;
  facturas_rectificadas?: { serie: string; numero: string; fecha_expedicion: string }[] | null;
  importe_rectificativa?: { base_rectificada: number; cuota_rectificada: number } | null;
}

export class CreateInvoiceUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository
  ) {}

  async execute(data: CreateInvoiceData): Promise<{ invoiceId: string }> {
    const lastRecord = await this.invoiceRepository.findLastBillingRecord(data.issuerId);
    const previousRecordHash = lastRecord?.currentRecordHash ?? 'START_OF_CHAIN';

    const subtotal = data.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice, 0);
    const totalTax = data.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice * line.taxRate, 0);
    const totalAmount = subtotal + totalTax;

    const issueDateString = data.issueDate.toISOString().split('T')[0]; // YYYY-MM-DD
    const dataToHash = `${data.issuerId}${data.invoiceNumber}${issueDateString}${totalAmount}${previousRecordHash}`;
    const currentRecordHash = await generateSha256Hash(dataToHash);
    
    // This signature is for our internal hash chain, not for Verifacti.
    const electronicSignature = `internal_hash_record`;

    const invoice = new Invoice({
      ...data,
      issueDate: Timestamp.fromDate(data.issueDate),
      dueDate: Timestamp.fromDate(data.dueDate),
      subtotal: subtotal,
      totalTax: totalTax,
      totalAmount: totalAmount,
      invoiceType: data.invoiceType,
      // Pass rectification data if it exists, ensuring they are null if not present
      tipo_rectificativa: data.tipo_rectificativa || null,
      facturas_rectificadas: data.facturas_rectificadas || null,
      importe_rectificativa: data.importe_rectificativa || null,
    });
    invoice.issue();

    let billingRecord: BillingRecord | null = null;
    let finalInvoiceId: string | null = null;
    
    try {
      // Temporarily assign an ID for the mapper, then remove it.
      invoice.id = 'temp-id';
      const verifactiPayload = invoiceToVerifactiJSON(
        invoice,
        { ...data.issuer, certificateSecretId: "placeholder" },
        data.customer,
      );
      invoice.id = undefined; // Remove temporary ID

      const verifactiResponse = await sendToVerifacti(verifactiPayload);

      invoice.verifactiId = verifactiResponse.uuid; 
      // Ensure the QR content is a full data URL
      invoice.qrCodeContent = verifactiResponse.qr.startsWith('data:image') 
        ? verifactiResponse.qr 
        : `data:image/png;base64,${verifactiResponse.qr}`;
      
      invoice.aeatStatus = 'PENDING';
      
      // Create the billing record AFTER getting the response
      billingRecord = new BillingRecord({
        invoiceId: '', 
        issuerId: data.issuerId,
        recordType: 'creation',
        timestamp: Timestamp.now(),
        previousRecordHash: previousRecordHash,
        currentRecordHash: currentRecordHash,
        electronicSignature: electronicSignature,
        verifactuResponse: verifactiResponse, // Save the response
      });
    
    } catch (error) {
       console.error('[CreateInvoiceUseCase] Error from Verifacti:', error);
       invoice.aeatStatus = 'REJECTED';

       // Create the billing record even on failure to log the attempt
       billingRecord = new BillingRecord({
        invoiceId: '', 
        issuerId: data.issuerId,
        recordType: 'creation',
        timestamp: Timestamp.now(),
        previousRecordHash: previousRecordHash,
        currentRecordHash: currentRecordHash,
        electronicSignature: electronicSignature,
        verifactuResponse: { error: error instanceof Error ? error.message : "Unknown error" },
       });

       throw error; // Re-throw the error to be handled by the action
    } finally {
      if (billingRecord) {
        const { invoiceId } = await this.invoiceRepository.saveInvoiceAndBillingRecord(
          invoice,
          billingRecord
        );
        finalInvoiceId = invoiceId;
      }
    }

    if (!finalInvoiceId) {
        // This should theoretically not happen if the logic is correct
        throw new Error('Failed to save invoice and billing record.');
    }

    return { invoiceId: finalInvoiceId };
  }
}
