'use server';

import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';

import { Invoice } from '@/backend/invoice/domain/entities';

// I need to check if ListInvoicesUseCase exists. 
// If not, I'll use the repository directly for now or create the use case.
// Given the pattern, I should probably create the Use Case if it's missing, but let's check first.
// I'll assume it might not exist yet as I only saw CreateInvoiceUseCase before.

import { CreateInvoiceUseCase, CreateInvoiceData } from '@/backend/invoice/application/use-cases/create-invoice.usecase';
import { FirestoreRetryQueueRepository } from '@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository';
import { Issuer } from '@/backend/invoice/domain/entities';
import { db } from '@/lib/firebase';

const invoiceRepository = new FirestoreInvoiceRepository();
const retryQueueRepository = new FirestoreRetryQueueRepository();

export async function getInvoices() {
    // Direct repository usage for list if UseCase is missing, 
    // but ideally we should have a UseCase.
    // Let's implement a simple list fetch here using the repository.
    // The repository interface likely has findAll().

    const invoices = await invoiceRepository.findAllInvoices();

    // Collect customer IDs for invoices missing customerName
    const missingCustomerIds = new Set<string>();
    invoices.forEach(i => {
        if (!i.customerName && i.customerId) {
            missingCustomerIds.add(i.customerId);
        }
    });

    const customerMap = new Map<string, string>();
    if (missingCustomerIds.size > 0) {
        // Fetch customers in batches or individually
        // For simplicity and given likely small number of distinct customers, we fetch them.
        // Ideally use whereIn if list is small, or just get all customers if that's easier/cached.
        // Let's fetch individually for now as a robust fallback.
        await Promise.all(Array.from(missingCustomerIds).map(async (id) => {
            const customer = await invoiceRepository.findCustomerById(id);
            if (customer) {
                customerMap.set(id, customer.name);
            }
        }));
    }

    // Serialize dates
    return invoices.map(i => ({
        id: i.id!,
        invoiceNumber: i.invoiceNumber,
        customerName: i.customerName || customerMap.get(i.customerId) || i.customer?.name || 'Unknown Customer',
        amount: i.totalAmount,
        status: i.status,
        verifactuStatus: i.aeatStatus || 'pending',
        date: i.issueDate.toDate().toLocaleDateString(),
    }));
}

export async function getIssuers(): Promise<Issuer[]> {
    const snapshot = await db.collection('companies').get(); // Companies are issuers
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as unknown as Issuer));
}

export async function getInvoice(id: string): Promise<any | null> {
    const invoice = await invoiceRepository.findInvoiceById(id);
    if (!invoice) return null;

    // Serialize for client component
    return {
        ...invoice,
        issueDate: invoice.issueDate.toDate(),
        dueDate: invoice.dueDate.toDate(),
        // Ensure nested objects are also plain if needed, but Issuer/Customer are interfaces so they should be fine
        // unless they contain Timestamps (which they don't seem to based on entities definition)
        // Also strip class methods by spreading
    };
}

export async function createInvoice(data: {
    issuerId: string;
    items: { description: string; quantity: number; unitPrice: number; taxRate: number }[];
    date: Date;
    type: 'F1' | 'F2';
    customerName?: string;
    customerTaxId?: string;
    customerAddress?: string;
    customerEmail?: string;
    customerPhone?: string;
}) {
    // Fetch Issuer
    const issuer = await invoiceRepository.findIssuerById(data.issuerId);
    if (!issuer) throw new Error('Issuer not found');

    let customerId = '';
    let customer: any = null;

    if (data.type === 'F1') {
        if (!data.customerName || !data.customerTaxId || !data.customerAddress) {
            throw new Error('Customer Name, Tax ID and Address are required for F1 invoices');
        }

        // Create a new customer for this invoice
        // We generate a new ID to ensure we capture the snapshot of the customer at this point in time
        // effectively treating it as a "one-off" customer for now, or we could check for duplicates.
        // For simplicity and to satisfy the "manual entry" requirement, we create a new record.
        const newCustomerRef = db.collection('customers').doc();
        customerId = newCustomerRef.id;
        customer = {
            id: customerId,
            name: data.customerName,
            taxId: data.customerTaxId,
            address: data.customerAddress,
            email: data.customerEmail || '',
            phone: data.customerPhone || '',
        };
        await newCustomerRef.set(customer);
    } else {
        // F2 (Simplified)
        // We need a placeholder customer or we can create a "General Public" customer if it doesn't exist
        // For now, let's create a specific "Simplified Customer" record for this invoice to keep it clean
        // or reuse a common one. Reusing is better for F2.
        // Let's try to find a "GENERIC_F2" customer, if not create it.
        const genericId = 'GENERIC_F2';
        const genericRef = db.collection('customers').doc(genericId);
        const genericSnap = await genericRef.get();

        if (!genericSnap.exists) {
            customer = {
                id: genericId,
                name: 'Cliente General',
                taxId: '00000000', // Dummy
                address: 'N/A',
                email: '',
                phone: '',
            };
            await genericRef.set(customer);
        } else {
            customer = { id: genericId, ...genericSnap.data() };
        }
        customerId = genericId;
    }

    // Generate Invoice Number (Simple logic for now, ideally should be sequential from DB)
    const invoiceNumber = `INV-${Date.now()}`;

    const useCase = new CreateInvoiceUseCase(invoiceRepository, retryQueueRepository);

    const invoiceData: CreateInvoiceData = {
        issuer,
        customer,
        invoiceNumber,
        issueDate: data.date,
        dueDate: data.date, // Same for now
        lines: data.items,
        issuerId: data.issuerId,
        customerId: customerId,
        invoiceType: data.type,
    };

    return await useCase.execute(invoiceData);
}

export async function rectifyInvoice(data: {
    originalInvoiceId: string;
    reason: string;
    type: 'S' | 'I';
    lines?: any[]; // InvoiceLine[]
}) {
    const { RectifyInvoiceUseCase } = await import('@/backend/invoice/application/use-cases/rectify-invoice.usecase');
    const useCase = new RectifyInvoiceUseCase(invoiceRepository, retryQueueRepository);
    return await useCase.execute(data);
}

export async function cancelInvoice(data: {
    invoiceId: string;
    reason: string;
}) {
    const { CancelInvoiceUseCase } = await import('@/backend/invoice/application/use-cases/cancel-invoice.usecase');
    const useCase = new CancelInvoiceUseCase(invoiceRepository);
    return await useCase.execute(data);
}

export async function checkInvoiceStatus(invoiceId: string) {
    const invoice = await invoiceRepository.findInvoiceById(invoiceId);
    if (!invoice || !invoice.verifactiId) {
        throw new Error('Invoice not found or has no Verifacti ID');
    }

    const { checkVerifactiStatus } = await import('@/backend/invoice/infrastructure/services/verifacti.service');
    const statusResponse = await checkVerifactiStatus(invoice.verifactiId);

    // Update status in DB
    const statusMap: Record<string, 'ACCEPTED' | 'REJECTED' | 'PENDING'> = {
        'Correcto': 'ACCEPTED',
        'Aceptado con errores': 'ACCEPTED',
        'Incorrecto': 'REJECTED',
        'Pendiente': 'PENDING',
        'Anulado': 'REJECTED', // Or cancelled
    };

    // Map Verifacti status to our AEAT status
    const newStatus = statusMap[statusResponse.estado] || 'PENDING';

    await invoiceRepository.updateAeatStatus(invoiceId, newStatus);

    return {
        status: newStatus,
        verifactiStatus: statusResponse.estado,
        details: statusResponse
    };
}
