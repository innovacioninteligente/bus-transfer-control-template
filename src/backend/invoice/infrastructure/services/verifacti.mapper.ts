import type { Invoice, Issuer, Customer, BillingRecord } from '@/backend/invoice/domain/entities';

/**
 * Transforms internal invoice data into the JSON format required by the Verifacti API.
 * This mapper handles different customer identification types (NIF, VIES, Passport, etc.).
 *
 * @param invoice - The internal Invoice object.
 * @param issuer - The internal Issuer object.
 * @param customer - The internal Customer object.
 * @param billingRecord - The internal BillingRecord object containing hash information.
 * @returns A JSON object ready to be sent to Verifacti.
 */
export function invoiceToVerifactiJSON(
  invoice: Invoice,
  issuer: Issuer,
  customer: Customer,
  billingRecord: BillingRecord
) {
  // Helper to format dates to YYYY-MM-DD
  const formatDate = (date: { toDate: () => Date }): string => {
    return date.toDate().toISOString().split('T')[0];
  };

  const receptor = () => {
    let receptorData: any = {
      nombre_razon_social: customer.name,
      email: customer.email,
    };
    if (customer.taxId) {
      receptorData.nif = customer.taxId;
    } else if (customer.id_otro) {
      receptorData.id_otro = {
        codigo_pais: customer.id_otro.codigo_pais,
        id_type: customer.id_otro.id_type,
        id: customer.id_otro.id,
      };
    }
    // For simplified invoices, customer details are not included in the 'receptor' block
    if (invoice.invoiceType === 'F2') {
        return undefined;
    }
    return receptorData;
  }

  return {
    // Invoice identification
    serie_factura: invoice.invoiceNumber.split('-')[0] || '',
    num_factura: invoice.invoiceNumber,
    fecha_expedicion: formatDate(invoice.issueDate),
    hora_expedicion: invoice.issueDate.toDate().toTimeString().split(' ')[0], // HH:MM:SS
    tipo_factura: invoice.invoiceType,
    descripcion: `Factura ${invoice.invoiceType === 'F1' ? 'normal' : 'simplificada'}`,


    // Issuer details
    emisor: {
      nif: issuer.taxId,
      nombre_razon_social: issuer.name,
      domicilio: issuer.address,
    },

    // Customer details
    receptor: receptor(),

    // Invoice line items
    items: invoice.lines.map(line => ({
      descripcion: line.description,
      cantidad: line.quantity,
      precio_unitario: line.unitPrice,
      importe: line.quantity * line.unitPrice,
      tipo_impositivo: line.taxRate * 100, // Verifacti expects percentage
    })),

    // Totals
    totales: {
      base_imponible: invoice.subtotal,
      total_iva: invoice.totalTax,
      total_factura: invoice.totalAmount,
    },

    // Veri*factu specific data
    registro_verifactu: {
      hash_anterior: billingRecord.previousRecordHash,
      hash_actual_sin_firma: billingRecord.currentRecordHash,
      firma_dispositivo: billingRecord.electronicSignature,
      timestamp: billingRecord.timestamp.toDate().toISOString(),
    },
    
    // callback_url: "https://yourapp.com/api/verifactu/webhook"
  };
}
