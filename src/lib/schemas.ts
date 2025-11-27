import { z } from 'zod';

export const invoiceLineSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be positive.'),
  unitPrice: z.coerce.number().min(0.01, 'Price must be positive.'),
  taxRate: z.coerce.number().min(0, 'Tax rate cannot be negative.').max(1, 'Tax rate cannot be over 100%.'),
});

const idOtroSchema = z.object({
  codigo_pais: z.string().length(2, "Country code must be 2 characters").optional().or(z.literal('')),
  id_type: z.enum(["02", "03", "04", "05", "06"]).optional(),
  id: z.string().optional(),
}).refine(data => {
    const fields = [data.codigo_pais, data.id_type, data.id];
    const filledFields = fields.filter(f => f !== undefined && f !== '').length;
    return filledFields === 0 || filledFields === 3;
}, {
    message: "Complete all alternative ID fields or leave them all empty.",
    path: ['id'],
});

const customerSchema = z.object({
    name: z.string().min(1, 'Customer Name is required.'),
    email: z.string().email('Invalid email address.').optional().or(z.literal('')),
    taxId: z.string().optional(),
    id_otro: idOtroSchema.optional(),
  }).refine(data => {
    const hasTaxId = !!data.taxId;
    const hasIdOtro = !!data.id_otro?.id && !!data.id_otro?.id_type && !!data.id_otro?.codigo_pais;
    return hasTaxId || hasIdOtro;
  }, {
    message: "Either Customer Tax ID or a complete alternative ID must be provided for F1 invoices.",
    path: ["taxId"],
});

// Base schema without superRefine
const baseInvoiceSchema = z.object({
  issuer: z.object({
    taxId: z.string().min(1, 'Issuer Tax ID is required.'),
    name: z.string().min(1, 'Issuer Name is required.'),
    address: z.string().min(1, 'Issuer Address is required.'),
  }),
  customer: z.any(),
  invoiceNumber: z.string().min(1, 'Invoice number is required.'),
  issueDate: z.date({ required_error: 'Issue date is required.' }),
  dueDate: z.date({ required_error: 'Due date is required.' }),
  lines: z.array(invoiceLineSchema).min(1, 'At least one line item is required.'),
});


// Normal invoice schema with specific refinements
export const invoiceFormSchema = baseInvoiceSchema.extend({
    invoiceType: z.enum(['F1', 'F2']).default('F1'),
}).superRefine((data, ctx) => {
    if (data.invoiceType === 'F1') {
        const result = customerSchema.safeParse(data.customer);
        if (!result.success) {
            result.error.issues.forEach(issue => {
                ctx.addIssue({
                    ...issue,
                    path: ['customer', ...issue.path],
                });
            });
        }
    }

    if (data.invoiceType === 'F2') {
        const totalAmount = data.lines.reduce((acc, line) => {
            const lineSubtotal = line.quantity * line.unitPrice;
            return acc + lineSubtotal + (lineSubtotal * line.taxRate);
        }, 0);

        if (totalAmount > 3000) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "The total amount for simplified invoices (F2) cannot exceed 3000€.",
                path: ['invoiceType'],
            });
        }
    }
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;


// --- Rectification Schemas ---
export const rectifyInvoiceFormSchema = baseInvoiceSchema.extend({
  invoiceType: z.enum(['R1', 'R2', 'R3', 'R4', 'R5']).default('R1'),
  tipo_rectificativa: z.enum(['S', 'I']).default('S'),
  facturas_rectificadas: z.array(z.object({
    serie: z.string(),
    numero: z.string(),
    fecha_expedicion: z.string(),
  })).min(1),
  importe_rectificativa: z.object({
    base_rectificada: z.coerce.number(),
    cuota_rectificada: z.coerce.number(),
  }).optional(),
}).superRefine((data, ctx) => {
    // Customer validation is always needed for rectifying invoices, as they can't be F2-like
    const result = customerSchema.safeParse(data.customer);
    if (!result.success) {
        result.error.issues.forEach(issue => {
            ctx.addIssue({
                ...issue,
                path: ['customer', ...issue.path],
            });
        });
    }

    if (data.tipo_rectificativa === 'S' && !data.importe_rectificativa) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Corrected total amounts are required for 'Substitution' type.",
            path: ['importe_rectificativa'],
        });
    }
});


export type RectifyInvoiceFormValues = z.infer<typeof rectifyInvoiceFormSchema>;
