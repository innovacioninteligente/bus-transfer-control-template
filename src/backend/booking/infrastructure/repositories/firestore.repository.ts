import { db } from '@/lib/firebase';
import { Booking } from '@/backend/booking/domain/entities';
import type { BookingRepository } from '@/backend/booking/domain/ports';
import { Timestamp } from 'firebase-admin/firestore';

export class FirestoreBookingRepository implements BookingRepository {
    private collection = db.collection('bookings');

    async save(booking: Booking): Promise<string> {
        const docRef = booking.id ? this.collection.doc(booking.id) : this.collection.doc();
        const data = { ...booking, id: docRef.id };

        // Ensure dates are Timestamps
        if (data.tripDetails?.date && !(data.tripDetails.date instanceof Timestamp)) {
            data.tripDetails.date = Timestamp.fromDate(data.tripDetails.date as any);
        }
        if (data.createdAt && !(data.createdAt instanceof Timestamp)) {
            data.createdAt = Timestamp.fromDate(data.createdAt as any);
        }

        await docRef.set(data, { merge: true });
        return docRef.id;
    }

    async findById(id: string): Promise<Booking | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return new Booking(doc.data() as any);
    }

    async findByReference(ref: string): Promise<Booking | null> {
        const snapshot = await this.collection.where('bookingReference', '==', ref).limit(1).get();
        if (snapshot.empty) return null;
        return new Booking(snapshot.docs[0].data() as any);
    }

    async findAll(): Promise<Booking[]> {
        const snapshot = await this.collection.orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => new Booking(doc.data() as any));
    }

    async updateStatus(id: string, status: Booking['status']): Promise<void> {
        await this.collection.doc(id).update({ status });
    }
}
