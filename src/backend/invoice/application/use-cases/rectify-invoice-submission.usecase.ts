import { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { sendToVerifacti } from '@/backend/invoice/infrastructure/services/verifacti.service';
import { invoiceToVerifactiJSON } from '@/backend/invoice/infrastructure/services/verifacti.mapper';
import { BillingRecord, Invoice } from '@/backend/invoice/domain/entities';
import { Timestamp } from 'firebase-admin/firestore';
import { generateSha256Hash } from '@/lib/hash';

export interface RectifyInvoiceData {
    originalInvoiceId: string;
    rectificationType: 'S' | 'I'; // S: Substitution, I: Differences
    reason: string;
    newLines: Invoice['lines'];
}

export class RectifyInvoiceSubmissionUseCase {
    constructor(
        private readonly invoiceRepository: InvoiceRepository
    ) { }

    async execute(data: RectifyInvoiceData): Promise<{ invoiceId: string }> {
        // 1. Fetch Original Invoice
        const originalInvoice = await this.invoiceRepository.findInvoiceById(data.originalInvoiceId);
        if (!originalInvoice) {
            throw new Error('Original invoice not found.');
        }

        if (originalInvoice.status !== 'issued') {
            throw new Error('Can only rectify issued invoices.');
        }

        // 2. Create Rectification Invoice (R1, R2, etc.)
        // For simplicity, we'll assume R1 (Rectificativa por error fundado en derecho y art. 80 Uno, Dos y Tres LIVA)
        // or just generic rectification.
        // We need to determine the invoice type based on rectification type.
        // Usually R1.

        const issuer = await this.invoiceRepository.findIssuerById(originalInvoice.issuerId);
        if (!issuer) throw new Error('Issuer not found');

        const customer = await this.invoiceRepository.findCustomerById(originalInvoice.customerId);
        if (!customer) throw new Error('Customer not found');

        // Calculate new totals
        const subtotal = data.newLines.reduce((acc, line) => acc + line.quantity * line.unitPrice, 0);
        const totalTax = data.newLines.reduce((acc, line) => acc + line.quantity * line.unitPrice * line.taxRate, 0);
        const totalAmount = subtotal + totalTax;

        // Generate new Invoice Number (should be sequential R-...)
        // For now, we mock it or assume the repo handles it? 
        // The repo doesn't auto-generate numbers usually.
        // We'll append '-R' to original for simplicity in this demo, but in real life it needs a separate series.
        const newInvoiceNumber = `${originalInvoice.invoiceNumber}-R${Date.now().toString().slice(-4)}`;

        const lastRecord = await this.invoiceRepository.findLastBillingRecord(originalInvoice.issuerId);
        const previousRecordHash = lastRecord?.currentRecordHash ?? 'START_OF_CHAIN';

        const issueDate = new Date();
        const issueDateString = issueDate.toISOString().split('T')[0];
        const dataToHash = `${originalInvoice.issuerId}${newInvoiceNumber}${issueDateString}${totalAmount}${previousRecordHash}`;
        const currentRecordHash = await generateSha256Hash(dataToHash);

        const rectificationInvoice = new Invoice({
            issuerId: originalInvoice.issuerId,
            customerId: originalInvoice.customerId,
            invoiceNumber: newInvoiceNumber,
            issueDate: Timestamp.fromDate(issueDate),
            dueDate: Timestamp.fromDate(issueDate), // Immediate due?
            lines: data.newLines,
            subtotal,
            totalTax,
            totalAmount,
            status: 'issued', // Created as issued directly?
            invoiceType: 'R1', // Assuming R1 for standard rectification
            tipo_rectificativa: data.rectificationType,
            facturas_rectificadas: [{
                serie: originalInvoice.invoiceNumber, // Assuming number includes serie or is the full ID
                numero: originalInvoice.invoiceNumber,
                fecha_expedicion: originalInvoice.issueDate.toDate().toISOString().split('T')[0]
            }],
            importe_rectificativa: {
                base_rectificada: originalInvoice.subtotal,
                cuota_rectificada: originalInvoice.totalTax
            }
        });

        // 3. Send to Verifacti
        let verifactiResponse;
        try {
            // Temporarily assign ID
            rectificationInvoice.id = 'temp-rect-id';
            const payload = invoiceToVerifactiJSON(
                rectificationInvoice,
                { ...issuer, certificateSecretId: 'placeholder' },
                customer
            );
            rectificationInvoice.id = undefined;

            verifactiResponse = await sendToVerifacti(payload);

            rectificationInvoice.verifactiId = verifactiResponse.uuid;
            rectificationInvoice.qrCodeContent = verifactiResponse.qr;
            rectificationInvoice.aeatStatus = 'ACCEPTED';

        } catch (error) {
            console.error('Verifacti rectification failed:', error);
            rectificationInvoice.aeatStatus = 'PENDING'; // Or REJECTED, but we might want to retry
            verifactiResponse = { error: error instanceof Error ? error.message : 'Unknown error' };
        }

        // 4. Save
        const billingRecord = new BillingRecord({
            invoiceId: '',
            issuerId: issuer.id!,
            recordType: 'creation', // It's a creation of a rectification invoice
            timestamp: Timestamp.now(),
            previousRecordHash,
            currentRecordHash,
            electronicSignature: 'sig',
            verifactuResponse: verifactiResponse
        });

        const { invoiceId } = await this.invoiceRepository.saveInvoiceAndBillingRecord(rectificationInvoice, billingRecord);

        // 5. Update Original Invoice?
        // Usually we don't modify the original, but we might mark it as rectified?
        // The domain doesn't have a 'rectified' status, but maybe we should add one.
        // For now, we leave it as 'issued'.

        return { invoiceId };
    }
}
