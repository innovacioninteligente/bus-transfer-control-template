import { z } from 'zod';

export const roadmapSchema = z.object({
    id: z.string().optional(), // UUID, optional for creation
    documentID: z.string().min(1, "Document ID is required"),
    client: z.object({
        name: z.string().min(1, "Client name is required"),
        email: z.string().email().optional().or(z.literal('')),
        phone: z.string().optional(),
        lastName: z.string().optional(),
    }),
    origin: z.string().min(1, "Origin is required"),
    destination: z.string().min(1, "Destination is required"),
    date: z.date({ required_error: "Date is required" }),
    passengers: z.coerce.number().min(1, "At least 1 passenger is required"),
    vehicle: z.string().min(1, "Vehicle is required"),
    driverId: z.string().min(1, "Driver ID is required"),
    serviceType: z.string().min(1, "Service Type is required"), // e.g., "Discrecional", "Transfer"
    contractedService: z.string().min(1, "Contracted Service is required"),
    price: z.coerce.number().min(0, "Price must be positive"),
    paymentMethod: z.string().min(1, "Payment Method is required"),
    status: z.enum(['Pending', 'Completed', 'Invoiced', 'Cancelled']).default('Pending'),

    // Optional linking fields
    invoiceNumber: z.string().optional(),
    invoiceUrl: z.string().optional(),
    bookingId: z.string().optional(),
});

export type RoadmapFormValues = z.infer<typeof roadmapSchema>;
