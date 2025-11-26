import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { BillingRecord, Invoice } from '@/backend/invoice/domain/entities';
import { generateSha256Hash } from '@/lib/hash';
import { Timestamp } from 'firebase-admin/firestore';
import { cancelInVerifacti } from '@/backend/invoice/infrastructure/services/verifacti.service';

export interface CancelInvoiceData {
  invoiceId: string;
  issuerId: string;
}

export class CancelInvoiceUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository
  ) {}

  async execute(data: CancelInvoiceData): Promise<void> {
    const invoiceData = await this.invoiceRepository.findInvoiceById(data.invoiceId);
    if (!invoiceData) {
      throw new Error(`Invoice with ID ${data.invoiceId} not found.`);
    }

    // Re-instantiate the Invoice to access its methods
    const invoice = new Invoice({
      ...invoiceData,
      issueDate: Timestamp.fromDate(new Date(invoiceData.issueDate)),
      dueDate: Timestamp.fromDate(new Date(invoiceData.dueDate)),
    });


    if(invoice.status === 'cancelled') {
        throw new Error('Invoice is already cancelled.');
    }

    const lastRecord = await this.invoiceRepository.findLastBillingRecord(data.issuerId);
    const previousRecordHash = lastRecord?.currentRecordHash ?? 'START_OF_CHAIN'; // Should never be start of chain here

    const cancellationTimestamp = new Date();
    const dataToHash = `${data.invoiceId}${cancellationTimestamp.toISOString()}${previousRecordHash}`;
    const currentRecordHash = await generateSha256Hash(dataToHash);
    
    // In a real scenario, this signature would come from Verifacti itself, but for the flow we need it.
    const electronicSignature = `sent-to-verifacti-for-cancellation`;
    let verifactiResponse = null;

    try {
        const issueDate = invoice.issueDate.toDate();
        const formattedDate = `${String(issueDate.getDate()).padStart(2, '0')}-${String(issueDate.getMonth() + 1).padStart(2, '0')}-${issueDate.getFullYear()}`;
        
        // The API requires the natural key, not the UUID
        verifactiResponse = await cancelInVerifacti({
            serie: invoice.invoiceNumber.split('-')[0] || '',
            numero: invoice.invoiceNumber,
            fecha_expedicion: formattedDate,
        });

        // The cancellation itself is now asynchronous. We mark our internal status as CANCELLED,
        // knowing it's pending in Verifacti.
        invoice.aeatStatus = 'CANCELLED';

    } catch(error) {
        console.error('[CancelInvoiceUseCase] Error from Verifacti:', error);
        // If the cancellation call itself fails, we mark it as rejected.
        invoice.aeatStatus = 'CANCELLATION_REJECTED';
        if (error instanceof Error) {
            throw new Error(`Verifacti Cancellation Error: ${error.message}`);
        }
        throw new Error('An unknown error occurred while communicating with Verifacti for cancellation.');
    } finally {
        invoice.cancel();
        
        const billingRecord = new BillingRecord({
            invoiceId: invoice.id!,
            issuerId: data.issuerId,
            recordType: 'cancellation',
            timestamp: Timestamp.fromDate(cancellationTimestamp),
            previousRecordHash: previousRecordHash,
            currentRecordHash: currentRecordHash,
            electronicSignature: electronicSignature,
            verifactuResponse: verifactiResponse,
        });

        await this.invoiceRepository.saveCancellation(invoice, billingRecord);
    }
  }
}
