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
      aeatStatus: 'PENDING', // Start as PENDING
      invoiceType: data.invoiceType,
    });
    invoice.issue();

    const billingRecord = new BillingRecord({
      invoiceId: '', 
      issuerId: data.issuerId,
      recordType: 'creation',
      timestamp: Timestamp.now(),
      previousRecordHash: previousRecordHash,
      currentRecordHash: currentRecordHash,
      electronicSignature: electronicSignature,
    });
    
    try {
      // The mapper no longer needs the issuer or the billing record for the payload
      const verifactiPayload = invoiceToVerifactiJSON(
        { ...invoice, id: 'temp-id' }, 
        { ...data.issuer, certificateSecretId: "placeholder" },
        data.customer,
        billingRecord
      );

      const verifactiResponse = await sendToVerifacti(verifactiPayload);

      // Store the UUID and QR content from the response
      invoice.verifactiId = verifactiResponse.uuid; 
      invoice.qrCodeContent = verifactiResponse.qr;
      
      // The status is PENDING, we don't know if it's ACCEPTED yet.
      invoice.aeatStatus = 'PENDING';
    
    } catch (error) {
       // If the API returns a 400 or 500, the invoice is rejected before being queued.
       console.error('[CreateInvoiceUseCase] Error from Verifacti:', error);
       invoice.aeatStatus = 'REJECTED';
       if (error instanceof Error) {
        throw new Error(`Verifacti Error: ${error.message}`);
       }
       throw new Error('An unknown error occurred while communicating with Verifacti.');
    } finally {
      const { invoiceId } = await this.invoiceRepository.saveInvoiceAndBillingRecord(
        invoice,
        billingRecord
      );
       return { invoiceId };
    }
  }
}
