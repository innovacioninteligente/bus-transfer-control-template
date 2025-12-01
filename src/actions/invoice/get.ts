'use server';

import { FirestoreInvoiceRepository } from '@/backend/invoice/infrastructure/repositories/firestore.repository';

const invoiceRepository = new FirestoreInvoiceRepository();

export async function getInvoices() {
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

export async function getInvoice(id: string): Promise<any | null> {
    const invoice = await invoiceRepository.findInvoiceById(id);
    if (!invoice) return null;

    // Serialize for client component
    return {
        ...invoice,
        issueDate: invoice.issueDate.toDate(),
        dueDate: invoice.dueDate.toDate(),
    };
}
