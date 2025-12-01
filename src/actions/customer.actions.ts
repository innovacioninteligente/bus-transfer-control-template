'use server';

import { db } from '@/lib/firebase';
import { Customer } from '@/backend/invoice/domain/entities';

export async function getCustomers(): Promise<Customer[]> {
    const snapshot = await db.collection('customers').get();
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Customer));
}
