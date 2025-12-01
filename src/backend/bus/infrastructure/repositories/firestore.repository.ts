import { db } from '@/lib/firebase';
import { Bus } from '../../domain/entities';
import { Timestamp } from 'firebase-admin/firestore';

export class FirestoreBusRepository {
    private collection = db.collection('buses');

    async save(bus: Bus): Promise<string> {
        const docRef = bus.id ? this.collection.doc(bus.id) : this.collection.doc();
        const data = { ...bus, id: docRef.id };

        if (data.createdAt && !(data.createdAt instanceof Timestamp)) {
            data.createdAt = Timestamp.fromDate(data.createdAt as any);
        }

        await docRef.set(data, { merge: true });
        return docRef.id;
    }

    async findById(id: string): Promise<Bus | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return new Bus(doc.data() as any);
    }

    async findAll(): Promise<Bus[]> {
        const snapshot = await this.collection.orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => new Bus(doc.data() as any));
    }
}
