import { db } from '@/lib/firebase';
import { RetryQueueRepository } from '../../domain/repositories/retry-queue.repository';
import { RetryTask } from '../../domain/entities/retry-task.entity';
import { Timestamp } from 'firebase-admin/firestore';

export class FirestoreRetryQueueRepository implements RetryQueueRepository {
    private collection = db.collection('retry_queue');

    async save(task: RetryTask): Promise<void> {
        await this.collection.doc(task.id).set({
            ...task,
            lastAttempt: task.lastAttempt ? Timestamp.fromDate(task.lastAttempt) : null,
            nextAttempt: Timestamp.fromDate(task.nextAttempt),
            createdAt: Timestamp.fromDate(task.createdAt),
            updatedAt: Timestamp.fromDate(task.updatedAt),
        });
    }

    async findById(id: string): Promise<RetryTask | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return this.mapDocToTask(doc);
    }

    async findPendingTasks(limit: number): Promise<RetryTask[]> {
        const now = Timestamp.now();
        const snapshot = await this.collection
            .where('status', '==', 'PENDING')
            .where('nextAttempt', '<=', now)
            .limit(limit)
            .get();

        return snapshot.docs.map(doc => this.mapDocToTask(doc));
    }

    async updateStatus(id: string, status: RetryTask['status'], error?: string, nextAttempt?: Date, attemptCount?: number): Promise<void> {
        const updateData: any = {
            status,
            updatedAt: Timestamp.now(),
        };

        if (error) updateData.error = error;
        if (nextAttempt) updateData.nextAttempt = Timestamp.fromDate(nextAttempt);
        if (attemptCount !== undefined) updateData.attemptCount = attemptCount;

        await this.collection.doc(id).update(updateData);
    }

    private mapDocToTask(doc: FirebaseFirestore.DocumentSnapshot): RetryTask {
        const data = doc.data()!;
        return {
            id: doc.id,
            invoiceId: data.invoiceId,
            attemptCount: data.attemptCount,
            lastAttempt: data.lastAttempt?.toDate() || null,
            nextAttempt: data.nextAttempt.toDate(),
            status: data.status,
            error: data.error,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        };
    }
}
