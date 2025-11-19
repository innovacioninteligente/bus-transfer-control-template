import { Invoice, BillingRecord, type InvoiceLine, type Issuer, type Customer } from '@/backend/invoice/domain/entities';
import type { InvoiceRepository, SigningService } from '@/backend/invoice/domain/ports';
import { generateSha256Hash } from '@/lib/hash';
import { Timestamp } from 'firebase/firestore';
import { invoiceToVerifactiJSON } from '@/backend/invoice/infrastructure/services/verifacti.mapper';

export interface CreateInvoiceData {
  issuer: Omit<Issuer, 'id' | 'certificateSecretId'>;
  customer: Omit<Customer, 'id'>;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  lines: InvoiceLine[];
  issuerId: string;
  customerId: string;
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

    // 2. Calculate totals directly in the use case
    const subtotal = data.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice, 0);
    const totalTax = data.lines.reduce((acc, line) => acc + line.quantity * line.unitPrice * line.taxRate, 0);
    const totalAmount = subtotal + totalTax;

    // 3. Prepare data string and generate hash
    const issueDateString = data.issueDate.toISOString().split('T')[0]; // YYYY-MM-DD
    const dataToHash = `${data.issuerId}${data.invoiceNumber}${issueDateString}${totalAmount}${previousRecordHash}`;
    const currentRecordHash = await generateSha256Hash(dataToHash);
    
    // 4. (Placeholder) Sign the newly generated hash
    const electronicSignature = await this.signingService.sign(currentRecordHash);

    // 5. Create domain entities
    const invoice = new Invoice({
      ...data,
      issueDate: Timestamp.fromDate(data.issueDate),
      dueDate: Timestamp.fromDate(data.dueDate),
      subtotal: subtotal,
      totalTax: totalTax,
      totalAmount: totalAmount,
    });
    invoice.issue(); // Mark as issued

    const billingRecord = new BillingRecord({
      invoiceId: '', // This will be set during persistence
      issuerId: data.issuerId,
      recordType: 'creation',
      timestamp: Timestamp.now(), // This will be replaced by serverTimestamp
      previousRecordHash: previousRecordHash,
      currentRecordHash: currentRecordHash,
      electronicSignature: electronicSignature,
    });

    // 6. Persist entities in a single transaction via the repository port
    const { invoiceId } = await this.invoiceRepository.saveInvoiceAndBillingRecord(
      invoice,
      billingRecord
    );
    
    // 7. Map data to Verifacti format (Task 1.3)
    const verifactiPayload = invoiceToVerifactiJSON(
      { ...invoice, id: invoiceId },
      { ...data.issuer, certificateSecretId: "placeholder" }, // full issuer
      data.customer, // full customer
      billingRecord
    );

    // 8. (Placeholder) In a real scenario, you would now send the billing record
    // to the tax agency's API (e.g., Veri*factu)
    console.log(`[UseCase] Mapped Verifacti Payload for invoice ${invoiceId}:`);
    console.log(JSON.stringify(verifactiPayload, null, 2));


    return { invoiceId };
  }
}
