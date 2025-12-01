'use server';

import { CancelInvoiceUseCase } from '@/backend/invoice/application/use-cases/cancel-invoice.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';

export async function cancelInvoice(data: { invoiceId: string; reason: string; }) {
    if (!data.invoiceId || !data.reason) {
        return { success: false, error: 'Invoice ID and Reason are required.' };
    }

    try {
        const invoiceRepository = new FirestoreInvoiceRepository();
        const cancelInvoiceUseCase = new CancelInvoiceUseCase(invoiceRepository);
        await cancelInvoiceUseCase.execute(data);
        return { success: true };
    } catch (error) {
        console.error('Error cancelling invoice:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, error: `Failed to cancel invoice: ${errorMessage}` };
    }
}
