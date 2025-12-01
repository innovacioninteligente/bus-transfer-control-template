import { Timestamp } from 'firebase-admin/firestore';

export interface CustomerData {
    name: string;
    email: string;
    phone: string;
}

export interface TripDetails {
    origin: string;
    destination: string;
    date: Timestamp;
    passengers: number;
    luggage?: number;
    flightNumber?: string;
    notes?: string;
}

export class Booking {
    id?: string;
    bookingReference: string;
    customerData: CustomerData;
    tripDetails: TripDetails;
    status: 'Pending' | 'Confirmed' | 'Cancelled' | 'ConvertedToRoadmap';
    paymentStatus: 'Unpaid' | 'Paid' | 'Partial';
    stripePaymentIntentId?: string;
    roadmapId?: string;
    createdAt: Timestamp;

    constructor(data: Omit<Booking, 'id' | 'status' | 'paymentStatus' | 'createdAt' | 'stripePaymentIntentId' | 'roadmapId'> & {
        id?: string;
        status?: 'Pending' | 'Confirmed' | 'Cancelled' | 'ConvertedToRoadmap';
        paymentStatus?: 'Unpaid' | 'Paid' | 'Partial';
        createdAt?: Timestamp;
        stripePaymentIntentId?: string;
        roadmapId?: string;
    }) {
        this.id = data.id;
        this.bookingReference = data.bookingReference;
        this.customerData = data.customerData;
        this.tripDetails = data.tripDetails;
        this.status = data.status || 'Pending';
        this.paymentStatus = data.paymentStatus || 'Unpaid';
        this.createdAt = data.createdAt || Timestamp.now();
        this.stripePaymentIntentId = data.stripePaymentIntentId;
        this.roadmapId = data.roadmapId;
    }
}
