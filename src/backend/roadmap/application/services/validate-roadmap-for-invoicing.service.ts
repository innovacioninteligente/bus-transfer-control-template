import { Roadmap } from '@/backend/roadmap/domain/entities';
import { UserRole } from '@/backend/user/domain/entities';

export class ValidateRoadmapForInvoicingService {

    validate(roadmap: Roadmap, userRole: UserRole): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        // 1. Role Check: Only admin or super-admin can validate/invoice
        if (userRole !== 'admin' && userRole !== 'super-admin') {
            return { valid: false, errors: ['Insufficient permissions. Only Admins can generate invoices.'] };
        }

        // 2. Status Check
        if (roadmap.status === 'Invoiced') {
            errors.push('Roadmap is already invoiced.');
        }
        if (roadmap.status === 'Cancelled') {
            errors.push('Cannot invoice a cancelled roadmap.');
        }

        // 3. Data Integrity Checks
        if (!roadmap.client.name) errors.push('Client Name is missing.');
        // We might require Tax ID for invoices, but Roadmap entity doesn't strictly have it in 'client' map yet.
        // Assuming 'client' map might need enrichment or we use a separate Customer entity lookup.
        // For now, we check what we have.

        if (!roadmap.price || roadmap.price <= 0) errors.push('Price must be positive.');
        if (!roadmap.serviceType) errors.push('Service Type is required.');

        return {
            valid: errors.length === 0,
            errors
        };
    }
}
