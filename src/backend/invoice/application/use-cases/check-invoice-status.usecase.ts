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
  verifactiStatus: string;
}

export class CheckInvoiceStatusUseCase {
  constructor(
    private readonly invoiceRepository: InvoiceRepository
  ) { }

  async execute(data: CheckInvoiceStatusData): Promise<CheckInvoiceStatusResult> {
    const invoice = await this.invoiceRepository.findInvoiceById(data.invoiceId);
    if (!invoice) {
      throw new Error(`Invoice with ID ${data.invoiceId} not found.`);
    }

    if (!invoice.verifactiId) {
      throw new Error('Invoice does not have a Verifacti ID to check.');
    }

    const verifactiResponse = await checkVerifactiStatus(invoice.verifactiId);

    let newStatus: Invoice['aeatStatus'];
    switch (verifactiResponse.estado) {
      case 'Correcto':
        newStatus = 'ACCEPTED';
        break;
      case 'Incorrecto':
      case 'No registrado':
        newStatus = 'REJECTED';
        break;
      case 'Anulado':
        newStatus = 'CANCELLED';
        break;
      case 'Pendiente':
      default:
        newStatus = 'PENDING';
        break;
    }

    if (newStatus !== invoice.aeatStatus) {
      await this.invoiceRepository.updateAeatStatus(data.invoiceId, newStatus);
    }

    return {
      invoiceId: data.invoiceId,
      oldStatus: invoice.aeatStatus,
      newStatus,
      verifactiStatus: verifactiResponse.estado,
    };
  }
}
