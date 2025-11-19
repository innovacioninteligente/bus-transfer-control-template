import { z } from 'zod';

export const invoiceLineSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be positive.'),
  unitPrice: z.coerce.number().min(0.01, 'Price must be positive.'),
  taxRate: z.coerce.number().min(0, 'Tax rate cannot be negative.').max(1, 'Tax rate cannot be over 100%.'),
});

const idOtroSchema = z.object({
  codigo_pais: z.string().length(2, "Country code must be 2 characters"),
  id_type: z.enum(["02", "03", "04", "05", "06"]), // 02: VIES, 03: Passport, etc.
  id: z.string().min(1, "ID is required"),
});

export const invoiceFormSchema = z.object({
  issuer: z.object({
    taxId: z.string().min(1, 'Issuer Tax ID is required.'),
    name: z.string().min(1, 'Issuer Name is required.'),
    address: z.string().min(1, 'Issuer Address is required.'),
  }),
  customer: z.object({
    taxId: z.string().optional(),
    id_otro: idOtroSchema.optional(),
    name: z.string().min(1, 'Customer Name is required.'),
    email: z.string().email('Invalid email address.').optional(),
  }).refine(data => data.taxId || data.id_otro, {
    message: "Either Customer Tax ID or an alternative ID must be provided.",
    path: ["taxId"], // path to show the error on
  }),
  invoiceType: z.enum(['F1', 'F2']).default('F1'),
  invoiceNumber: z.string().min(1, 'Invoice number is required.'),
  issueDate: z.date({ required_error: 'Issue date is required.' }),
  dueDate: z.date({ required_error: 'Due date is required.' }),
  lines: z.array(invoiceLineSchema).min(1, 'At least one line item is required.'),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;
