'use server';

import { RectifyInvoiceUseCase } from '@/backend/invoice/application/use-cases/rectify-invoice.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { FirestoreRetryQueueRepository } from '@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository';

export async function rectifyInvoice(data: {
    originalInvoiceId: string;
    reason: string;
    type: 'S' | 'I';
    lines?: any[];
    invoiceNumber?: string;
    issueDate?: Date;
    dueDate?: Date;
    invoiceType?: 'R1' | 'R2' | 'R3' | 'R4' | 'R5';
    facturas_rectificadas?: any[];
    importe_rectificativa?: any;
}) {
    try {
        const invoiceRepository = new FirestoreInvoiceRepository();
        const retryQueueRepository = new FirestoreRetryQueueRepository();
        const useCase = new RectifyInvoiceUseCase(invoiceRepository, retryQueueRepository);
        const result = await useCase.execute(data);
        return { success: true, invoiceId: result.invoiceId };
    } catch (error) {
        console.error('Error rectifying invoice:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, error: `Failed to rectify invoice: ${errorMessage}` };
    }
}
