import { db } from '@/lib/firebase';
import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { BillingRecord, Invoice, type Customer, type Issuer } from '@/backend/invoice/domain/entities';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  runTransaction,
  doc,
  serverTimestamp,
  getDoc,
  DocumentSnapshot,
} from 'firebase/firestore';

function snapshotToInvoice(snapshot: DocumentSnapshot): Invoice {
    const data = snapshot.data()!;
    // Firestore Timestamps need to be converted to our domain entity, which expects Timestamps.
    // If they are already Timestamps, this is fine. If they are something else, we need to convert.
    // For this case, we assume they are valid Firestore Timestamps.
    return new Invoice({
        ...data,
        id: snapshot.id,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
    } as any); // 'as any' to bypass strict constructor typing, assuming data matches
}

export class FirestoreInvoiceRepository implements InvoiceRepository {
  
  async findInvoiceById(invoiceId: string): Promise<Invoice | null> {
    const invoiceRef = doc(db, 'invoices', invoiceId);
    const invoiceSnap = await getDoc(invoiceRef);

    if (!invoiceSnap.exists()) {
        return null;
    }
    return snapshotToInvoice(invoiceSnap);
  }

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

  async saveCancellation(
    invoice: Invoice,
    record: BillingRecord
  ): Promise<{ invoiceId: string; recordId: string }> {
    const invoiceRef = doc(db, 'invoices', invoice.id!);
    const newRecordRef = doc(collection(db, 'billing_records'));

    await runTransaction(db, async (transaction) => {
      // Update the existing invoice's status
      transaction.update(invoiceRef, { 
        status: 'cancelled',
        aeatStatus: invoice.aeatStatus,
      });
      
      // Create a new billing record for the cancellation
      transaction.set(newRecordRef, {
        ...record,
        id: newRecordRef.id,
        invoiceId: invoice.id,
        timestamp: serverTimestamp(),
      });
    });

    return { invoiceId: invoice.id!, recordId: newRecordRef.id };
  }
}
