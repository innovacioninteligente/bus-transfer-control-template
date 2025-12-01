'use server';

import { z } from 'zod';
import { invoiceLineSchema } from '@/lib/schemas';
import { CreateInvoiceUseCase } from '@/backend/invoice/application/use-cases/create-invoice.usecase';
import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';
import { FirestoreRetryQueueRepository } from '@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository';
import { db } from '@/lib/firebase';
import type { Issuer, Customer } from '@/backend/invoice/domain/entities';

// Schema matching the form input from CreateInvoiceSheet and InvoiceForm
const createInvoiceActionSchema = z.object({
    issuerId: z.string().optional(),
    issuer: z.object({
        taxId: z.string(),
        name: z.string(),
        address: z.string(),
        city: z.string().optional(),
        postalCode: z.string().optional(),
        country: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
    }).optional(),
    date: z.date().optional(), // InvoiceForm sends issueDate
    issueDate: z.date().optional(), // InvoiceForm sends issueDate
    type: z.enum(["F1", "F2"]).optional(), // InvoiceForm sends invoiceType
    invoiceType: z.enum(["F1", "F2"]).optional(), // InvoiceForm sends invoiceType
    customerName: z.string().optional(),
    customerTaxId: z.string().optional(),
    customerAddress: z.string().optional(),
    customerEmail: z.string().optional(),
    customerPhone: z.string().optional(),
    customer: z.any().optional(), // InvoiceForm sends customer object
    items: z.array(invoiceLineSchema).optional(),
    lines: z.array(invoiceLineSchema).optional(), // InvoiceForm sends lines
}).refine(data => data.issuerId || data.issuer, "Either issuerId or issuer details must be provided");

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

export async function createInvoice(values: z.infer<typeof createInvoiceActionSchema>) {
    try {
        const validation = createInvoiceActionSchema.safeParse(values);
        if (!validation.success) {
            const errors = validation.error.flatten().fieldErrors;
            const errorMessage = Object.entries(errors).map(([key, value]) => `${key}: ${value}`).join("\n");
            return { success: false, error: `Invalid input data: ${errorMessage}` };
        }

        const data = validation.data;
        let issuer: Omit<Issuer, 'id' | 'certificateSecretId'>;
        let issuerId = data.issuerId || '';

        if (data.issuerId) {
            // Fetch Issuer (Company)
            const companyDoc = await db.collection('companies').doc(data.issuerId).get();
            if (!companyDoc.exists) {
                return { success: false, error: 'Issuer (Company) not found' };
            }
            const companyData = companyDoc.data() as any;
            issuer = {
                taxId: companyData.taxId,
                name: companyData.name,
                address: companyData.address,
                city: companyData.city,
                postalCode: companyData.postalCode,
                country: companyData.country,
                email: companyData.email,
                phone: companyData.phone,
            };
        } else if (data.issuer) {
            // Use provided issuer details
            issuer = {
                taxId: data.issuer.taxId,
                name: data.issuer.name,
                address: data.issuer.address,
                city: data.issuer.city,
                postalCode: data.issuer.postalCode,
                country: data.issuer.country,
                email: data.issuer.email,
                phone: data.issuer.phone,
            };
            // We might need to create/find issuer doc to get an ID
            issuerId = await findOrCreateDoc('issuers', 'taxId', issuer.taxId, { ...issuer, certificateSecretId: 'placeholder' });
        } else {
            return { success: false, error: 'Issuer information missing' };
        }

        // Normalize other fields
        const invoiceType = data.type || data.invoiceType || 'F1';
        const issueDate = data.date || data.issueDate || new Date();
        const lines = data.items || data.lines || [];

        if (lines.length === 0) {
            return { success: false, error: 'At least one item is required' };
        }

        // Construct Customer object
        let customer: Customer | undefined;
        if (invoiceType === 'F1') {
            if (data.customer) {
                customer = data.customer;
            } else {
                customer = {
                    name: data.customerName || 'Unknown',
                    taxId: data.customerTaxId,
                    address: data.customerAddress,
                    email: data.customerEmail,
                    phone: data.customerPhone,
                };
            }
        }

        let customerId = '';
        if (customer) {
            const customerQueryField = customer.taxId ? 'taxId' : 'name';
            const customerQueryValue = customer.taxId || customer.name;
            customerId = await findOrCreateDoc('customers', customerQueryField, customerQueryValue, customer);
        }

        // Generate Invoice Number (Temporary Logic)
        const invoiceNumber = `INV-${Date.now()}`;

        // Composition Root
        const invoiceRepository = new FirestoreInvoiceRepository();
        const retryQueueRepository = new FirestoreRetryQueueRepository();
        const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepository, retryQueueRepository);

        // Execute the use case
        const result = await createInvoiceUseCase.execute({
            issuer: issuer,
            customer: customer || { name: 'General Public' } as Customer,
            invoiceNumber: invoiceNumber,
            issueDate: issueDate,
            dueDate: issueDate,
            lines: lines,
            issuerId: issuerId,
            customerId: customerId,
            invoiceType: invoiceType,
        });

        return { success: true, invoiceId: result.invoiceId };
    } catch (error) {
        console.error('Error creating invoice:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, error: `Failed to create invoice: ${errorMessage}` };
    }
}
