'use server';

import { z } from 'zod';
import { invoiceFormSchema } from '@/lib/schemas';
import { CreateInvoiceUseCase } from '@/backend/invoice/application/use-cases/create-invoice.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { PlaceholderSigningService } from '@/backend/invoice/infrastructure/services/signing.service';
import type { Issuer, Customer } from '@/backend/invoice/domain/entities';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDocs, query, where } from 'firebase/firestore';


// Helper to find or create a document
async function findOrCreateDoc(collectionName: string, taxId: string, data: Omit<Issuer | Customer, 'id' | 'taxId'>): Promise<string> {
  const collRef = collection(db, collectionName);
  const q = query(collRef, where('taxId', '==', taxId));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    return snapshot.docs[0].id;
  } else {
    const newDocRef = doc(collRef);
    await setDoc(newDocRef, { ...data, taxId, id: newDocRef.id });
    return newDocRef.id;
  }
}


export async function createInvoiceAction(values: z.infer<typeof invoiceFormSchema>) {
  try {
    const validation = invoiceFormSchema.safeParse(values);
    if (!validation.success) {
      return { success: false, error: 'Invalid input data.' };
    }
    
    const { issuer, customer, ...invoiceData } = validation.data;

    // In a real app, issuer certificate would be handled securely
    const issuerId = await findOrCreateDoc('issuers', issuer.taxId, { name: issuer.name, address: issuer.address, certificateSecretId: 'placeholder_secret_id'});
    const customerId = await findOrCreateDoc('customers', customer.taxId, { name: customer.name, email: customer.email });


    // Composition Root: Instantiate dependencies for the use case
    const invoiceRepository = new FirestoreInvoiceRepository();
    const signingService = new PlaceholderSigningService();
    const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepository, signingService);

    // Execute the use case
    const result = await createInvoiceUseCase.execute({
      ...invoiceData,
      issuer: {
        name: issuer.name,
        address: issuer.address,
        taxId: issuer.taxId
      },
      customer: {
        name: customer.name,
        email: customer.email,
        taxId: customer.taxId
      },
      issuerId,
      customerId
    });

    return { success: true, invoiceId: result.invoiceId };
  } catch (error) {
    console.error('Error creating invoice:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to create invoice: ${errorMessage}` };
  }
}
