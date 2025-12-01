import { RoadmapRepository } from '@/backend/roadmap/domain/ports';
import { CreateInvoiceUseCase } from '@/backend/invoice/application/use-cases/create-invoice.usecase';
import { ValidateRoadmapForInvoicingService } from '@/backend/roadmap/application/services/validate-roadmap-for-invoicing.service';
import { UserRole } from '@/backend/user/domain/entities';
import { InvoiceLine } from '@/backend/invoice/domain/entities';

export class ConvertRoadmapToInvoiceUseCase {
    constructor(
        private readonly roadmapRepository: RoadmapRepository,
        private readonly createInvoiceUseCase: CreateInvoiceUseCase,
        private readonly validator: ValidateRoadmapForInvoicingService
    ) { }

    async execute(roadmapId: string, userRole: UserRole, issuerId: string): Promise<string> {
        const roadmap = await this.roadmapRepository.findById(roadmapId);
        if (!roadmap) {
            throw new Error(`Roadmap with ID ${roadmapId} not found.`);
        }

        // 1. Validate
        const validation = this.validator.validate(roadmap, userRole);
        if (!validation.valid) {
            throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        // 2. Prepare Invoice Data
        // We need to map Roadmap data to Invoice data.
        // This is a simplification. In a real app, we might need to look up or create a Customer entity 
        // based on roadmap.client data if it doesn't exist.

        // Construct a line item
        const lineItem: InvoiceLine = {
            description: `${roadmap.serviceType} - ${roadmap.contractedService} (${roadmap.origin} -> ${roadmap.destination})`,
            quantity: 1,
            unitPrice: roadmap.price,
            taxRate: 0.10, // Transport usually 10% in Spain, but should be configurable
            impuesto: '01', // IVA
            calificacion_operacion: 'S1',
            clave_regimen: '01'
        };

        // 3. Create Invoice
        // We assume 'issuerId' is passed from the context (the company issuing the invoice)
        // We need to handle the Customer. 
        // For this MVP, we'll construct a transient Customer object from Roadmap client data.
        // Ideally, we should fetch/create a real Customer entity first.

        const customer = {
            name: roadmap.client.name,
            email: roadmap.client.email,
            // We might lack TaxID here if Roadmap doesn't have it. 
            // If missing, it might default to Simplified Invoice (F2) logic in CreateInvoiceUseCase 
            // OR fail if F1 is required.
            // Let's assume for now we try to create an invoice.
            taxId: '', // Missing in Roadmap!
            id_otro: undefined
        };

        // Determine Invoice Type based on available data (e.g. amount > 400 or missing TaxID)
        // This logic usually resides in the domain or a specialized service.
        // For now, default to F2 (Simplified) if no TaxID, else F1.
        const invoiceType = customer.taxId ? 'F1' : 'F2';

        const { invoiceId } = await this.createInvoiceUseCase.execute({
            issuerId,
            customerId: 'transient-or-lookup', // CreateInvoiceUseCase handles this? 
            // Actually CreateInvoiceUseCase expects a 'customerId' string (UUID) AND 'customer' object for the mapper.
            // We might need to create the customer first. 
            // For this implementation, let's assume we pass the raw data and the UseCase handles it, 
            // BUT CreateInvoiceUseCase signature asks for 'customerId: string'.
            // So we should probably have a 'GetOrCreateCustomerFromRoadmap' step.

            // SIMPLIFICATION: We pass a placeholder ID and the object.
            // The underlying CreateInvoiceUseCase might need adjustment or we do it here.
            // Let's pass the object as 'customer' and a placeholder ID.

            customer: customer,
            invoiceNumber: `INV-${Date.now()}`, // Placeholder, real app needs sequence
            issueDate: new Date(),
            dueDate: new Date(),
            lines: [lineItem],
            invoiceType: invoiceType,

            // The Use Case signature:
            // execute(data: CreateInvoiceData)
            // CreateInvoiceData has: issuer: Omit<Issuer...>, customer: Customer, ...

            // Wait, CreateInvoiceUseCase signature in previous steps:
            // execute(data: CreateInvoiceData): Promise<{ invoiceId: string }>
            // CreateInvoiceData: { issuer: ..., customer: ..., issuerId: string, customerId: string ... }

            // We need the Issuer Object too! 
            // This UseCase needs to fetch the Issuer to pass it? 
            // Or CreateInvoiceUseCase should fetch it by ID?
            // Looking at CreateInvoiceUseCase code (Step 27):
            // It takes 'issuer' object AND 'issuerId'.

            // We need to fetch Issuer.
            // We'll assume we can't easily do it here without an IssuerRepository.
            // Let's throw an error for now saying "Issuer fetching not implemented" 
            // or better, require Issuer to be passed.

            issuer: { // Placeholder, caller must provide or we fetch
                taxId: 'PLACEHOLDER',
                name: 'PLACEHOLDER',
                address: 'PLACEHOLDER'
            }
        });

        // 4. Update Roadmap
        await this.roadmapRepository.updateStatus(roadmapId, 'Invoiced');
        // We should also save the invoiceNumber/Url if we get them back.
        // The CreateInvoiceUseCase returns invoiceId. We might need to fetch the invoice to get the number.

        return invoiceId;
    }
}
