'use server';

import { revalidatePath } from "next/cache";
import { FirestoreRoadmapRepository } from "@/backend/roadmap/infrastructure/repositories/firestore.repository";
import { CreateInvoiceUseCase, CreateInvoiceData } from "@/backend/invoice/application/use-cases/create-invoice.usecase";
import { FirestoreInvoiceRepository } from "@/backend/invoice/infrastructure/repositories/firestore.repository";
import { FirestoreRetryQueueRepository } from "@/backend/invoice/infrastructure/repositories/firestore-retry-queue.repository";
import { VerifactiService } from "@/backend/invoice/infrastructure/verifacti-service";
import { FirestoreCompanyRepository } from "@/backend/company/infrastructure/repositories/firestore.repository";
import { InvoiceLine } from "@/backend/invoice/domain/entities";

// Define the input type expected from the UI Sheet
export type GenerateInvoiceInput = {
    issuerId: string;
    customerId: string; // ID or empty if new/unknown
    customerName: string;
    customerTaxId: string;
    customerAddress: string;
    items: {
        description: string;
        quantity: number;
        unitPrice: number;
        taxRate: number;
    }[];
    issueDate: Date;
    dueDate: Date;
    type: 'F1' | 'F2';
};

export async function generateInvoiceFromRoadmap(roadmapId: string, input: GenerateInvoiceInput) {
    try {
        const roadmapRepository = new FirestoreRoadmapRepository();
        const roadmap = await roadmapRepository.findById(roadmapId);

        if (!roadmap) {
            return { success: false, error: "Roadmap not found" };
        }

        if (roadmap.status === 'Invoiced') {
            return { success: false, error: "Roadmap is already invoiced" };
        }

        // 1. Fetch Issuer (Company)
        const companyRepository = new FirestoreCompanyRepository();
        const issuer = await companyRepository.findById(input.issuerId);

        if (!issuer) {
            return { success: false, error: "Issuer (Company) not found" };
        }

        // 2. Construct CreateInvoiceData
        const invoiceData: CreateInvoiceData = {
            issuer: {
                name: issuer.name,
                taxId: issuer.taxId,
                address: issuer.address,
                city: issuer.city,
                postalCode: issuer.postalCode,
                country: issuer.country,
                email: issuer.email,
                phone: issuer.phone,
            },
            customer: {
                id: input.customerId || undefined, // If empty string, undefined
                name: input.customerName,
                taxId: input.customerTaxId,
                address: input.customerAddress,
                email: roadmap.client.email, // Use email from roadmap if available
            },
            invoiceNumber: `F-${Date.now()}`, // Placeholder

            issueDate: input.issueDate,
            dueDate: input.dueDate,
            lines: input.items as InvoiceLine[],
            issuerId: input.issuerId,
            customerId: input.customerId || 'unknown', // Use 'unknown' or generate ID?
            invoiceType: input.type,
        };

        // 3. Execute Use Case
        const invoiceRepository = new FirestoreInvoiceRepository();
        const retryQueueRepository = new FirestoreRetryQueueRepository();

        const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepository, retryQueueRepository);

        const result = await createInvoiceUseCase.execute(invoiceData);

        // 4. Update Roadmap
        await roadmapRepository.updateStatus(roadmapId, 'Invoiced');

        roadmap.status = 'Invoiced';
        roadmap.invoiceNumber = invoiceData.invoiceNumber;

        await roadmapRepository.save(roadmap);

        revalidatePath('/admin/roadmaps');
        revalidatePath('/invoices');

        return { success: true, invoiceId: result.invoiceId };

    } catch (error) {
        console.error("Error generating invoice from roadmap:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}
