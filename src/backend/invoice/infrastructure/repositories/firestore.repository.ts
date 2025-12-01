import { db } from '@/lib/firebase';
import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { BillingRecord, Customer, Invoice, Issuer } from '@/backend/invoice/domain/entities';
import {
  Timestamp,
  type DocumentSnapshot,
} from 'firebase-admin/firestore';

function snapshotToInvoice(snapshot: DocumentSnapshot): Invoice {
  const data = snapshot.data()!;
  // Firestore Timestamps need to be converted to our domain entity, which expects Timestamps.
  return new Invoice({
    ...data,
    id: snapshot.id,
    issueDate: data.issueDate,
    dueDate: data.dueDate,
  } as any); // 'as any' to bypass strict constructor typing, assuming data matches
}

export class FirestoreInvoiceRepository implements InvoiceRepository {

  async findInvoiceById(invoiceId: string): Promise<Invoice | null> {
    const invoiceRef = db.collection('invoices').doc(invoiceId);
    const invoiceSnap = await invoiceRef.get();

    if (!invoiceSnap.exists) {
      return null;
    }
    const invoice = snapshotToInvoice(invoiceSnap);

    // Also fetch issuer and customer for the single invoice view
    const issuer = await this.findIssuerById(invoice.issuerId);
    const customer = invoice.customerId ? await this.findCustomerById(invoice.customerId) : null;

    if (issuer) invoice.issuer = issuer;
    if (customer) invoice.customer = customer;

    return invoice;
  }

  async findAllInvoices(): Promise<Invoice[]> {
    const invoicesRef = db.collection('invoices');
    const snapshot = await invoicesRef.orderBy('issueDate', 'desc').get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(snapshotToInvoice);
  }

  async findLastBillingRecord(issuerId: string): Promise<BillingRecord | null> {
    const recordsRef = db.collection('billing_records');
    const q = await recordsRef
      .where('issuerId', '==', issuerId)
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (q.empty) {
      return null;
    }

    const data = q.docs[0].data();
    return new BillingRecord({
      ...data,
      id: q.docs[0].id,
      timestamp: data.timestamp,
    } as any);
  }

  async saveInvoiceAndBillingRecord(
    invoice: Invoice,
    record: BillingRecord
  ): Promise<{ invoiceId: string; recordId: string }> {
    const newInvoiceRef = db.collection('invoices').doc();
    const newRecordRef = db.collection('billing_records').doc();

    // Convert class instance to a plain object for Firestore
    const invoiceData = { ...invoice };
    // These properties are not part of the Invoice data model in the DB
    delete (invoiceData as any).issuer;
    delete (invoiceData as any).customer;


    await db.runTransaction(async (transaction) => {
      transaction.set(newInvoiceRef, {
        ...invoiceData,
        id: newInvoiceRef.id,
      });

      transaction.set(newRecordRef, {
        ...record,
        id: newRecordRef.id,
        invoiceId: newInvoiceRef.id,
        timestamp: Timestamp.now(),
      });
    });

    return { invoiceId: newInvoiceRef.id, recordId: newRecordRef.id };
  }

  async saveCancellation(
    invoice: Invoice,
    record: BillingRecord
  ): Promise<{ invoiceId: string; recordId: string }> {
    const invoiceRef = db.collection('invoices').doc(invoice.id!);
    const newRecordRef = db.collection('billing_records').doc();

    await db.runTransaction(async (transaction) => {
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
        timestamp: Timestamp.now(),
      });
    });

    return { invoiceId: invoice.id!, recordId: newRecordRef.id };
  }

  async updateAeatStatus(invoiceId: string, status: Invoice['aeatStatus']): Promise<void> {
    const invoiceRef = db.collection('invoices').doc(invoiceId);
    await invoiceRef.update({ aeatStatus: status });
  }

  async findIssuerById(issuerId: string): Promise<Issuer | null> {
    // Companies are now acting as Issuers
    const doc = await db.collection('companies').doc(issuerId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as unknown as Issuer;
  }

  async findCustomerById(customerId: string): Promise<Customer | null> {
    const doc = await db.collection('customers').doc(customerId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as Customer;
  }

  async findAllBillingRecords(issuerId: string): Promise<BillingRecord[]> {
    const recordsRef = db.collection('billing_records');
    const snapshot = await recordsRef
      .where('issuerId', '==', issuerId)
      .orderBy('timestamp', 'asc') // Order by timestamp ascending to traverse the chain
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return new BillingRecord({
        ...data,
        id: doc.id,
        timestamp: data.timestamp,
      } as any);
    });
  }
}
