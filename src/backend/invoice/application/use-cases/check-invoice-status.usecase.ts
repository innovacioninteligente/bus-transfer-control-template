import type { InvoiceRepository } from '@/backend/invoice/domain/ports';
import { checkVerifactiStatus } from '@/backend/invoice/infrastructure/services/verifacti.service';
import type { Invoice } from '@/backend/invoice/domain/entities';

export interface CheckInvoiceStatusData {
  invoiceId: string;
}

export interface CheckInvoiceStatusResult {
    invoiceId: string;
    oldStatus: Invoice['aeatStatus'];
    newStatus: Invoice['aeatStatus'];
}

export class CheckInvoiceStatusUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository
  ) {}

  async execute(data: CheckInvoiceStatusData): Promise<CheckInvoiceStatusResult> {
    const invoice = await this.invoiceRepository.findInvoiceById(data.invoiceId);
    if (!invoice) {
      throw new Error(`Invoice with ID ${data.invoiceId} not found.`);
    }

    if (!invoice.verifactiId) {
      throw new Error('Invoice does not have a Verifacti ID to check.');
    }
    
    if (invoice.aeatStatus !== 'PENDING') {
      // No need to check status if it's already resolved
      return { 
        invoiceId: data.invoiceId, 
        oldStatus: invoice.aeatStatus,
        newStatus: invoice.aeatStatus 
      };
    }

    const verifactiResponse = await checkVerifactiStatus(invoice.verifactiId);
    const newStatus = verifactiResponse.status;
    
    await this.invoiceRepository.updateAeatStatus(data.invoiceId, newStatus);
    
    return {
      invoiceId: data.invoiceId,
      oldStatus: invoice.aeatStatus,
      newStatus,
    };
  }
}
