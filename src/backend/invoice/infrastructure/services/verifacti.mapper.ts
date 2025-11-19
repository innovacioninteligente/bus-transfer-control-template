import type { Invoice, Issuer, Customer, BillingRecord } from '@/backend/invoice/domain/entities';

/**
 * Transforms internal invoice data into the JSON format required by the Verifacti API.
 * NOTE: This is a presumptive structure based on common invoicing API patterns.
 * It should be verified against the official Verifacti API documentation.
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

  return {
    // Invoice identification
    serie_factura: invoice.invoiceNumber.split('-')[0] || '',
    num_factura: invoice.invoiceNumber,
    fecha_expedicion: formatDate(invoice.issueDate),
    hora_expedicion: invoice.issueDate.toDate().toTimeString().split(' ')[0], // HH:MM:SS

    // Issuer details
    emisor: {
      nif: issuer.taxId,
      nombre_razon_social: issuer.name,
      domicilio: issuer.address,
    },

    // Customer details
    receptor: {
      nif: customer.taxId,
      nombre_razon_social: customer.name,
      email: customer.email,
    },

    // Invoice line items
    items: invoice.lines.map(line => ({
      descripcion: line.description,
      cantidad: line.quantity,
      precio_unitario: line.unitPrice,
      importe: line.quantity * line.unitPrice,
      tipo_impositivo: line.taxRate * 100, // Assuming Verifacti wants percentage
    })),

    // Totals
    totales: {
      base_imponible: invoice.subtotal,
      total_iva: invoice.totalTax,
      total_factura: invoice.totalAmount,
    },

    // Veri*factu specific data
    // This is the core of the Veri*factu compliance
    registro_verifactu: {
      hash_anterior: billingRecord.previousRecordHash,
      // The current hash is sent for Verifacti to sign it.
      // Verifacti will generate its own signature which becomes the "firma"
      hash_actual_sin_firma: billingRecord.currentRecordHash, 
      // The signature from our system (placeholder for now)
      firma_dispositivo: billingRecord.electronicSignature,
      // Timestamp from our system
      timestamp: billingRecord.timestamp.toDate().toISOString(),
    },
    
    // URL for callbacks or notifications from Verifacti (optional, but good practice)
    // callback_url: "https://yourapp.com/api/verifactu/webhook"
  };
}
