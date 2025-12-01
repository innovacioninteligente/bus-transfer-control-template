import { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { generateSha256Hash } from '@/lib/hash';

export interface AuditResult {
    passed: boolean;
    recordsChecked: number;
    errors: string[];
}

export class VerifyHashChainUseCase {
    constructor(
        private readonly invoiceRepository: InvoiceRepository
    ) { }

    async execute(issuerId: string): Promise<AuditResult> {
        const records = await this.invoiceRepository.findAllBillingRecords(issuerId);
        const errors: string[] = [];

        if (records.length === 0) {
            return { passed: true, recordsChecked: 0, errors: [] };
        }

        let previousHash = 'START_OF_CHAIN';

        for (const record of records) {
            // 1. Verify Chain Link
            if (record.previousRecordHash !== previousHash) {
                errors.push(`Broken chain at record ${record.id} (Invoice: ${record.invoiceId}). Expected prevHash ${previousHash}, got ${record.previousRecordHash}`);
                // If chain is broken, we can't verify subsequent hashes reliably against the chain, 
                // but we can still check if the current hash matches the data + declared prevHash.
            }

            // 2. Verify Current Hash Integrity
            const invoice = await this.invoiceRepository.findInvoiceById(record.invoiceId);
            if (!invoice) {
                errors.push(`Invoice not found for record ${record.id}`);
                continue;
            }

            // Reconstruct data to hash
            // Note: We need to be very careful to match the exact string format used during creation.
            // Format: `${issuerId}${invoiceNumber}${issueDateString}${totalAmount}${previousRecordHash}`

            const issueDateString = invoice.issueDate.toDate().toISOString().split('T')[0];
            const dataToHash = `${invoice.issuerId}${invoice.invoiceNumber}${issueDateString}${invoice.totalAmount}${record.previousRecordHash}`;

            const calculatedHash = await generateSha256Hash(dataToHash);

            if (calculatedHash !== record.currentRecordHash) {
                errors.push(`Hash mismatch at record ${record.id} (Invoice: ${record.invoiceId}). Calculated: ${calculatedHash}, Stored: ${record.currentRecordHash}`);
            }

            // Update previousHash for next iteration
            previousHash = record.currentRecordHash;
        }

        return {
            passed: errors.length === 0,
            recordsChecked: records.length,
            errors
        };
    }
}
