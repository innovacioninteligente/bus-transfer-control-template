import type { Invoice, Issuer, Customer } from '@/backend/invoice/domain/entities';

/**
 * Transforms internal invoice data into the JSON format required by the Verifacti API.
 * This mapper handles different customer identification types (NIF, VIES, Passport, etc.)
 * and includes rectification data when necessary.
 *
 * @param invoice - The internal Invoice object.
 * @param issuer - The internal Issuer object.
 * @param customer - The internal Customer object.
 * @returns A JSON object ready to be sent to Verifacti.
 */
export function invoiceToVerifactiJSON(
  invoice: Invoice,
  issuer: Issuer,
  customer: Customer
) {
  // Helper to format dates to DD-MM-YYYY as per new documentation
  const formatDate = (date: { toDate: () => Date }): string => {
    const d = date.toDate();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getReceptor = () => {
    // For simplified invoices, customer details are not included
    if (invoice.invoiceType === 'F2') {
        return {};
    }

    let receptorData: any = {
      nombre: customer.name,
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
    return { ...receptorData };
  };

  const getRectificationData = () => {
    if (!invoice.invoiceType.startsWith('R')) {
        return {};
    }
    
    const rectificationPayload: any = {};
    if (invoice.tipo_rectificativa) {
        rectificationPayload.tipo_rectificativa = invoice.tipo_rectificativa;
    }
    if (invoice.facturas_rectificadas) {
        rectificationPayload.facturas_rectificadas = invoice.facturas_rectificadas;
    }
    if (invoice.importe_rectificativa) {
        rectificationPayload.importe_rectificativa = {
            base_rectificada: invoice.importe_rectificativa.base_rectificada.toFixed(2),
            cuota_rectificada: invoice.importe_rectificativa.cuota_rectificada.toFixed(2),
        };
    }
    return rectificationPayload;
  };


  // --- Verifacti Payload ---
  const payload: any = {
    serie: invoice.invoiceNumber.split('-')[0] || '',
    numero: invoice.invoiceNumber,
    fecha_expedicion: formatDate(invoice.issueDate),
    tipo_factura: invoice.invoiceType,
    descripcion: `Factura ${invoice.invoiceType}`,
    
    // Customer Details
    ...getReceptor(),

    // Line items
    lineas: invoice.lines.map(line => {
      const baseImponible = line.quantity * line.unitPrice;
      const cuotaRepercutida = baseImponible * line.taxRate;
      return {
        base_imponible: baseImponible.toFixed(2),
        tipo_impositivo: (line.taxRate * 100).toFixed(2),
        cuota_repercutida: cuotaRepercutida.toFixed(2),
        impuesto: line.impuesto || '01', 
        calificacion_operacion: line.calificacion_operacion || 'S1',
        clave_regimen: line.clave_regimen || '01',
      };
    }),
    
    // Totals
    importe_total: invoice.totalAmount.toFixed(2),

    // Rectification data (if applicable)
    ...getRectificationData(),
  };

  return payload;
}
