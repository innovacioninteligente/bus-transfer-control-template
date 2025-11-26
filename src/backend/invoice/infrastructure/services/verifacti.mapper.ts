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
  // Helper to format dates to DD-MM-YYYY as per new documentation
  const formatDate = (date: { toDate: () => Date }): string => {
    const d = date.toDate();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const receptor = () => {
    // For simplified invoices, customer details are not included
    if (invoice.invoiceType === 'F2') {
        return undefined;
    }

    let receptorData: any = {
      nombre: customer.name,
      // email is not part of the verifacti spec, so we don't send it.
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
    return receptorData;
  };

  const totales = {
      base_imponible: invoice.subtotal.toFixed(2),
      importe_total: invoice.totalAmount.toFixed(2),
  }

  // --- Verifacti Payload ---
  const payload: any = {
    serie: invoice.invoiceNumber.split('-')[0] || '',
    numero: invoice.invoiceNumber,
    fecha_expedicion: formatDate(invoice.issueDate),
    tipo_factura: invoice.invoiceType,
    descripcion: `Factura ${invoice.invoiceType === 'F1' ? 'normal' : 'simplificada'}`,
    
    // Customer Details
    ...receptor(),

    // Line items
    lineas: invoice.lines.map(line => {
      const baseImponible = line.quantity * line.unitPrice;
      const cuotaRepercutida = baseImponible * line.taxRate;
      return {
        base_imponible: baseImponible.toFixed(2),
        tipo_impositivo: (line.taxRate * 100).toFixed(2),
        cuota_repercutida: cuotaRepercutida.toFixed(2),
        // Use provided values or defaults from documentation
        impuesto: line.impuesto || '01', 
        calificacion_operacion: line.calificacion_operacion || 'S1',
        clave_regimen: line.clave_regimen || '01',
      };
    }),
    
    // Totals
    importe_total: invoice.totalAmount.toFixed(2),

    // The 'registro_verifactu' block is no longer part of the /create endpoint
    // It's a concept handled internally by Verifacti based on our API Key.
    // The hash chain is for our own internal audit trail.
  };

  return payload;
}
