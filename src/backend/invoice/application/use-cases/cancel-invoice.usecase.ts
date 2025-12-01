import { Invoice, BillingRecord } from '@/backend/invoice/domain/entities';
import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { generateSha256Hash } from '@/lib/hash';
import { Timestamp } from 'firebase-admin/firestore';
import { cancelInVerifacti } from '@/backend/invoice/infrastructure/services/verifacti.service';

export interface CancelInvoiceData {
  invoiceId: string;
  reason: string;
}

export class CancelInvoiceUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository
  ) { }

  async execute(data: CancelInvoiceData): Promise<void> {
    const invoice = await this.invoiceRepository.findInvoiceById(data.invoiceId);
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    if (invoice.status === 'cancelled') {
      throw new Error('Invoice is already cancelled');
    }

    const lastRecord = await this.invoiceRepository.findLastBillingRecord(invoice.issuerId);
    const previousRecordHash = lastRecord?.currentRecordHash ?? 'START_OF_CHAIN';

    // Cancellation Record Hash
    // What data do we hash for cancellation? 
    // Usually the cancellation record itself or the previous hash + cancellation event.
    // For simplicity and internal chain integrity, we hash the invoice ID + timestamp + previous hash.
    const timestamp = Timestamp.now();
    const dataToHash = `${invoice.id}${timestamp.toMillis()}${previousRecordHash}`;
    const currentRecordHash = await generateSha256Hash(dataToHash);
    const electronicSignature = `internal_hash_record_cancellation`;

    // Call Verifacti Cancel
    // Payload: serie, numero, fecha_expedicion
    const issueDate = invoice.issueDate.toDate();
    const day = issueDate.getDate().toString().padStart(2, '0');
    const month = (issueDate.getMonth() + 1).toString().padStart(2, '0');
    const year = issueDate.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;

    const cancelPayload = {
      serie: invoice.invoiceNumber, // Assuming number is the series for now or contains it
      numero: invoice.invoiceNumber,
      fecha_expedicion: formattedDate
    };

    let verifactuResponse = null;
    try {
      verifactuResponse = await cancelInVerifacti(cancelPayload);
      // If successful, we proceed to mark locally as cancelled
    } catch (error) {
      console.error('[CancelInvoiceUseCase] Error from Verifacti:', error);
      // If it fails, we might still want to cancel locally but mark AEAT status as failed?
      // Or block cancellation?
      // Usually we should block if we can't report it, OR queue it.
      // For now, let's throw to inform user.
      throw error;
    }

    // Create Billing Record for Cancellation
    const billingRecord = new BillingRecord({
      invoiceId: invoice.id!,
      issuerId: invoice.issuerId,
      recordType: 'cancellation',
      timestamp: timestamp,
      previousRecordHash: previousRecordHash,
      currentRecordHash: currentRecordHash,
      electronicSignature: electronicSignature,
      verifactuResponse: verifactuResponse
    });

    // Update Invoice Status and Save Record
    await this.invoiceRepository.saveCancellation(invoice, billingRecord);
  }
}
