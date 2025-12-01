export interface RetryTask {
    id: string;
    invoiceId: string;
    attemptCount: number;
    lastAttempt: Date | null;
    nextAttempt: Date;
    status: 'PENDING' | 'PROCESSING' | 'FAILED' | 'COMPLETED';
    error?: string;
    createdAt: Date;
    updatedAt: Date;
}
