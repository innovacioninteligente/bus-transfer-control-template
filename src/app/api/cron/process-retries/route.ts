import { NextResponse } from 'next/server';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { FirestoreRetryQueueRepository } from '@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository';
import { RetryInvoiceSubmissionUseCase } from '@/backend/invoice/application/use-cases/retry-invoice-submission.usecase';

// This route should be protected, e.g., by a secret header or only allowed from Vercel Cron
export async function GET(req: Request) {
    try {
        const invoiceRepository = new FirestoreInvoiceRepository();
        const retryQueueRepository = new FirestoreRetryQueueRepository();
        const retryUseCase = new RetryInvoiceSubmissionUseCase(invoiceRepository, retryQueueRepository);

        const result = await retryUseCase.execute(10); // Process up to 10 tasks

        return NextResponse.json({
            success: true,
            processed: result.processed,
            successCount: result.success,
            failedCount: result.failed
        });
    } catch (error) {
        console.error('Error processing retries:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
