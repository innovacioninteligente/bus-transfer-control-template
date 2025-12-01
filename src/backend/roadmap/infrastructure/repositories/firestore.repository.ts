import { db } from '@/lib/firebase';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';
import { Timestamp } from 'firebase-admin/firestore';

export class FirestoreRoadmapRepository implements RoadmapRepository {
    private collection = db.collection('roadmaps');

    async save(roadmap: Roadmap): Promise<string> {
        const docRef = roadmap.id ? this.collection.doc(roadmap.id) : this.collection.doc();
        const data = { ...roadmap, id: docRef.id };

        // Ensure dates are Timestamps
        if (data.date && !(data.date instanceof Timestamp)) {
            data.date = Timestamp.fromDate(data.date as any);
        }

        const sanitizedData = this.sanitizeData(data);

        await docRef.set(sanitizedData, { merge: true });
        return docRef.id;
    }

    private sanitizeData(data: any): any {
        if (data === undefined) return null;
        if (data === null) return null;
        if (data instanceof Timestamp) return data;
        if (data instanceof Date) return data; // Firestore handles Dates too, but we prefer Timestamps usually.

        if (Array.isArray(data)) {
            return data.map(item => this.sanitizeData(item));
        }

        if (typeof data === 'object') {
            const sanitized: any = {};
            for (const key in data) {
                sanitized[key] = this.sanitizeData(data[key]);
            }
            return sanitized;
        }

        return data;
    }

    async findById(id: string): Promise<Roadmap | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return new Roadmap(doc.data() as any);
    }

    async findAll(): Promise<Roadmap[]> {
        const snapshot = await this.collection.orderBy('date', 'desc').get();
        return snapshot.docs.map(doc => new Roadmap(doc.data() as any));
    }

    async findByDriverId(driverId: string): Promise<Roadmap[]> {
        const snapshot = await this.collection
            .where('driverId', '==', driverId)
            .orderBy('date', 'desc')
            .get();
        return snapshot.docs.map(doc => new Roadmap(doc.data() as any));
    }

    async findByDateRange(start: Date, end: Date): Promise<Roadmap[]> {
        const snapshot = await this.collection
            .where('date', '>=', Timestamp.fromDate(start))
            .where('date', '<=', Timestamp.fromDate(end))
            .orderBy('date', 'asc')
            .get();
        return snapshot.docs.map(doc => new Roadmap(doc.data() as any));
    }

    async updateStatus(id: string, status: Roadmap['status']): Promise<void> {
        await this.collection.doc(id).update({ status });
    }

    async update(id: string, data: Partial<Roadmap>): Promise<void> {
        const sanitizedData = this.sanitizeData(data);
        await this.collection.doc(id).update(sanitizedData);
    }
}
