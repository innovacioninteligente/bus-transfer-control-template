'use server';

import { CheckInvoiceStatusUseCase } from '@/backend/invoice/application/use-cases/check-invoice-status.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';

export async function checkInvoiceStatus(invoiceId: string) {
    if (!invoiceId) {
        return { success: false, error: 'Invoice ID is required.' };
    }

    try {
        const invoiceRepository = new FirestoreInvoiceRepository();
        const checkStatusUseCase = new CheckInvoiceStatusUseCase(invoiceRepository);

        const result = await checkStatusUseCase.execute({ invoiceId });

        return {
            success: true,
            status: result.newStatus,
            oldStatus: result.oldStatus,
            verifactiStatus: result.verifactiStatus
        };
    } catch (error) {
        console.error('Error checking invoice status:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, error: `Failed to check status: ${errorMessage}` };
    }
}
