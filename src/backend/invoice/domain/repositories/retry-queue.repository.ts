import { RetryTask } from "../entities/retry-task.entity";

export interface RetryQueueRepository {
    save(task: RetryTask): Promise<void>;
    findById(id: string): Promise<RetryTask | null>;
    findPendingTasks(limit: number): Promise<RetryTask[]>;
    updateStatus(id: string, status: RetryTask['status'], error?: string, nextAttempt?: Date, attemptCount?: number): Promise<void>;
}
