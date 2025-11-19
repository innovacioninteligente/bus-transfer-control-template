import { db } from '@/lib/firebase';
import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import type { BillingRecord, Invoice } from '@/backend/invoice/domain/entities';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  runTransaction,
  doc,
  serverTimestamp
} from 'firebase/firestore';

export class FirestoreInvoiceRepository implements InvoiceRepository {
  async findLastBillingRecord(issuerId: string): Promise<BillingRecord | null> {
    const recordsRef = collection(db, 'billing_records');
    const q = query(
      recordsRef,
      where('issuerId', '==', issuerId),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    return querySnapshot.docs[0].data() as BillingRecord;
  }

  async saveInvoiceAndBillingRecord(
    invoice: Invoice,
    record: BillingRecord
  ): Promise<{ invoiceId: string; recordId: string }> {
    const newInvoiceRef = doc(collection(db, 'invoices'));
    const newRecordRef = doc(collection(db, 'billing_records'));

    await runTransaction(db, async (transaction) => {
      transaction.set(newInvoiceRef, {
        ...invoice,
        id: newInvoiceRef.id,
      });
      
      transaction.set(newRecordRef, {
        ...record,
        id: newRecordRef.id,
        invoiceId: newInvoiceRef.id,
        timestamp: serverTimestamp(),
      });
    });

    return { invoiceId: newInvoiceRef.id, recordId: newRecordRef.id };
  }
}
