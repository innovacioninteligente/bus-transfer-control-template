'use server';

import { z } from 'zod';
import { invoiceFormSchema } from '@/lib/schemas';
import { CreateInvoiceUseCase } from '@/backend/invoice/application/use-cases/create-invoice.usecase';
import { CancelInvoiceUseCase } from '@/backend/invoice/application/use-cases/cancel-invoice.usecase';
import { CheckInvoiceStatusUseCase } from '@/backend/invoice/application/use-cases/check-invoice-status.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { FirestoreRetryQueueRepository } from '@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository';
import type { Issuer, Customer } from '@/backend/invoice/domain/entities';
import { db } from '@/lib/firebase';

// Helper to find or create a document
async function findOrCreateDoc(collectionName: string, queryField: string, queryValue: string, data: Omit<Issuer, 'id'> | Omit<Customer, 'id'>): Promise<string> {
  const collRef = db.collection(collectionName);
  const q = await collRef.where(queryField, '==', queryValue).get();

  if (!q.empty) {
    return q.docs[0].id;
  } else {
    const newDocRef = collRef.doc();
    await newDocRef.set({ ...data, id: newDocRef.id });
    return newDocRef.id;
  }
}


export async function createInvoiceAction(values: z.infer<typeof invoiceFormSchema>) {
  try {
    const validation = invoiceFormSchema.safeParse(values);
    if (!validation.success) {
      const errors = validation.error.flatten().fieldErrors;
      const errorMessage = Object.entries(errors).map(([key, value]) => `${key}: ${value}`).join("\n");
      return { success: false, error: `Invalid input data: ${errorMessage}` };
    }

    const { issuer, customer, ...invoiceData } = validation.data;

    // In a real app, issuer certificate would be handled securely
    const issuerId = await findOrCreateDoc('issuers', 'taxId', issuer.taxId, { name: issuer.name, address: issuer.address, certificateSecretId: 'placeholder_secret_id', taxId: issuer.taxId });

    let customerId = '';
    // Only look for customer if it's a normal invoice (F1)
    if (invoiceData.invoiceType === 'F1' && customer) {
      // Use taxId for Spanish customers, or a composite key for others
      const customerQueryField = customer.taxId ? 'taxId' : 'id_otro.id';
      const customerQueryValue = customer.taxId || customer.id_otro!.id;
      customerId = await findOrCreateDoc('customers', customerQueryField, customerQueryValue, { name: customer.name, email: customer.email, taxId: customer.taxId, id_otro: customer.id_otro });
    }


    // Composition Root
    const invoiceRepository = new FirestoreInvoiceRepository();
    const retryQueueRepository = new FirestoreRetryQueueRepository();
    const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepository, retryQueueRepository);

    // Execute the use case
    const result = await createInvoiceUseCase.execute({
      ...invoiceData,
      issuer: {
        name: issuer.name,
        address: issuer.address,
        taxId: issuer.taxId
      },
      customer: customer,
      issuerId,
      customerId,
      invoiceType: invoiceData.invoiceType,
    });

    return { success: true, invoiceId: result.invoiceId };
  } catch (error) {
    console.error('Error creating invoice:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to create invoice: ${errorMessage}` };
  }
}

export async function cancelInvoiceAction(invoiceId: string, reason: string) {
  if (!invoiceId || !reason) {
    return { success: false, error: 'Invoice ID and Reason are required.' };
  }

  try {
    const invoiceRepository = new FirestoreInvoiceRepository();
    const cancelInvoiceUseCase = new CancelInvoiceUseCase(invoiceRepository);

    await cancelInvoiceUseCase.execute({ invoiceId, reason });

    return { success: true };
  } catch (error) {
    console.error('Error cancelling invoice:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to cancel invoice: ${errorMessage}` };
  }
}


export async function checkInvoiceStatusAction(invoiceId: string) {
  if (!invoiceId) {
    return { success: false, error: 'Invoice ID is required.' };
  }

  try {
    const invoiceRepository = new FirestoreInvoiceRepository();
    const checkStatusUseCase = new CheckInvoiceStatusUseCase(invoiceRepository);

    const result = await checkStatusUseCase.execute({ invoiceId });

    return { success: true, status: result.newStatus };
  } catch (error) {
    console.error('Error checking invoice status:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to check status: ${errorMessage}` };
  }
}
