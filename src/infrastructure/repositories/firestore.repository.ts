import { db } from '@/lib/firebase';
import type { InvoiceRepository } from '@/domain/ports';
import type { BillingRecord, Invoice } from '@/domain/entities';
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
  async findLastBillingRecord(issuerId: string): Promise<{ hash: string } | null> {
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

    const lastRecord = querySnapshot.docs[0].data();
    return { hash: lastRecord.currentRecordHash };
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
