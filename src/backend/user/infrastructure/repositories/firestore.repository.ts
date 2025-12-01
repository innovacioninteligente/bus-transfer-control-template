import { db } from '@/lib/firebase';
import { User, type UserRole } from '@/backend/user/domain/entities';
import type { UserRepository } from '@/backend/user/domain/ports';
import { Timestamp } from 'firebase-admin/firestore';

export class FirestoreUserRepository implements UserRepository {
    private collection = db.collection('users');

    async save(user: User): Promise<void> {
        const data: any = { ...user };

        // Sanitize optional fields to null if undefined
        if (data.phone === undefined) data.phone = null;
        if (data.licenseNumber === undefined) data.licenseNumber = null;
        if (data.vehicleId === undefined) data.vehicleId = null;

        // Ensure dates are Timestamps
        if (data.createdAt && !(data.createdAt instanceof Timestamp)) {
            data.createdAt = Timestamp.fromDate(data.createdAt as any);
        }

        await this.collection.doc(user.uid).set(data, { merge: true });
    }

    async findById(uid: string): Promise<User | null> {
        const doc = await this.collection.doc(uid).get();
        if (!doc.exists) return null;
        return new User(doc.data() as any);
    }

    async findByEmail(email: string): Promise<User | null> {
        const snapshot = await this.collection.where('email', '==', email).limit(1).get();
        if (snapshot.empty) return null;
        return new User(snapshot.docs[0].data() as any);
    }

    async findAll(): Promise<User[]> {
        const snapshot = await this.collection.orderBy('displayName').get();
        return snapshot.docs.map(doc => new User(doc.data() as any));
    }

    async findByRole(role: UserRole): Promise<User[]> {
        const snapshot = await this.collection.where('role', '==', role).get();
        return snapshot.docs.map(doc => new User(doc.data() as any));
    }

    async update(uid: string, data: Partial<User>): Promise<void> {
        const sanitizedData = this.sanitizeData(data);
        await this.collection.doc(uid).update(sanitizedData);
    }

    async delete(uid: string): Promise<void> {
        await this.collection.doc(uid).delete();
    }

    private sanitizeData(data: any): any {
        if (data === undefined) return null;
        if (data === null) return null;
        if (data instanceof Timestamp) return data;
        if (data instanceof Date) return data;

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
}
