import { generateInvoiceHash, type InvoiceHashInput } from '@/ai/flows/invoice-hash-generation';
import { Invoice, BillingRecord, type InvoiceLine } from '@/domain/entities';
import type { InvoiceRepository, SigningService } from '@/domain/ports';
import { Timestamp } from 'firebase/firestore';

export interface CreateInvoiceData {
  issuerId: string;
  customerId: string;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  lines: InvoiceLine[];
}

export class CreateInvoiceUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository,
    private readonly signingService: SigningService
  ) {}

  async execute(data: CreateInvoiceData): Promise<{ invoiceId: string }> {
    // 1. Fetch the previous billing record hash
    const lastRecord = await this.invoiceRepository.findLastBillingRecord(data.issuerId);
    const previousRecordHash = lastRecord?.currentRecordHash ?? 'START_OF_CHAIN';

    // 2. Prepare data for the AI-powered hashing and calculation flow
    const hashInput: InvoiceHashInput = {
      issuerId: data.issuerId,
      invoiceNumber: data.invoiceNumber,
      issueDate: data.issueDate.toISOString().split('T')[0], // YYYY-MM-DD
      lines: data.lines,
      previousRecordHash: previousRecordHash,
    };

    // 3. Call the Genkit flow to get calculated totals and the new hash
    const hashOutput = await generateInvoiceHash(hashInput);

    // 4. (Placeholder) Sign the newly generated hash
    const electronicSignature = await this.signingService.sign(hashOutput.currentRecordHash);

    // 5. Create domain entities
    const invoice = new Invoice({
      ...data,
      issueDate: Timestamp.fromDate(data.issueDate),
      dueDate: Timestamp.fromDate(data.dueDate),
      subtotal: hashOutput.subtotal,
      totalTax: hashOutput.totalTax,
      totalAmount: hashOutput.totalAmount,
    });
    invoice.issue(); // Mark as issued

    const billingRecord = new BillingRecord({
      invoiceId: '', // This will be set during persistence
      issuerId: data.issuerId,
      recordType: 'creation',
      timestamp: Timestamp.now(), // This will be replaced by serverTimestamp
      previousRecordHash: previousRecordHash,
      currentRecordHash: hashOutput.currentRecordHash,
      electronicSignature: electronicSignature,
    });

    // 6. Persist entities in a single transaction via the repository port
    const { invoiceId } = await this.invoiceRepository.saveInvoiceAndBillingRecord(
      invoice,
      billingRecord
    );

    // 7. (Placeholder) In a real scenario, you would now send the billing record
    // to the tax agency's API (e.g., Veri*factu)
    console.log(`[UseCase] Placeholder for sending record ${invoiceId} to tax agency.`);

    return { invoiceId };
  }
}
