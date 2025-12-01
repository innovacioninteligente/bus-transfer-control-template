import { z } from 'zod';

export const bookingSchema = z.object({
    id: z.string().optional(),
    bookingReference: z.string().min(1, "Booking Reference is required"),
    customerData: z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Invalid email"),
        phone: z.string().min(1, "Phone is required"),
    }),
    tripDetails: z.object({
        origin: z.string().min(1, "Origin is required"),
        destination: z.string().min(1, "Destination is required"),
        date: z.date({ required_error: "Date is required" }),
        passengers: z.coerce.number().min(1),
        luggage: z.coerce.number().optional(),
        flightNumber: z.string().optional(),
        notes: z.string().optional(),
    }),
    status: z.enum(['Pending', 'Confirmed', 'Cancelled', 'ConvertedToRoadmap']).default('Pending'),
    paymentStatus: z.enum(['Unpaid', 'Paid', 'Partial']).default('Unpaid'),
    stripePaymentIntentId: z.string().optional(),
    roadmapId: z.string().optional(),
    createdAt: z.date().optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
