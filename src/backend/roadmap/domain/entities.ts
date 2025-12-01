import { Timestamp } from 'firebase-admin/firestore';

export interface ClientData {
    name: string;
    email?: string;
    phone?: string;
    lastName?: string;
}

export class Roadmap {
    id?: string;
    documentID: string;
    client: ClientData;
    origin: string;
    destination: string;
    date: Timestamp;
    passengers: number;
    vehicle: string;
    busId?: string; // Optional link to Bus entity
    driverId?: string; // Optional if Unassigned
    serviceType: string;
    contractedService: string;
    price: number;
    paymentMethod: string;
    status: 'Unassigned' | 'Pending' | 'In Progress' | 'Completed' | 'Invoiced' | 'Cancelled';
    invoiceNumber?: string;
    invoiceUrl?: string;
    pdfUrl?: string;
    notes?: string;
    bookingId?: string;

    // Execution details
    startTime?: Timestamp;
    endTime?: Timestamp;
    startLocation?: { lat: number; lng: number; address?: string };
    endLocation?: { lat: number; lng: number; address?: string };

    constructor(data: Omit<Roadmap, 'id' | 'status' | 'invoiceNumber' | 'invoiceUrl' | 'pdfUrl' | 'bookingId'> & {
        id?: string;
        status?: 'Unassigned' | 'Pending' | 'In Progress' | 'Completed' | 'Invoiced' | 'Cancelled';
        invoiceNumber?: string;
        invoiceUrl?: string;
        pdfUrl?: string;
        notes?: string;
        bookingId?: string;
        busId?: string;
        startTime?: Timestamp;
        endTime?: Timestamp;
        startLocation?: { lat: number; lng: number; address?: string };
        endLocation?: { lat: number; lng: number; address?: string };
    }) {
        this.id = data.id;
        this.documentID = data.documentID;
        this.client = data.client;
        this.origin = data.origin;
        this.destination = data.destination;
        this.date = data.date;
        this.passengers = data.passengers;
        this.vehicle = data.vehicle;
        this.busId = data.busId;
        this.driverId = data.driverId;
        this.serviceType = data.serviceType;
        this.contractedService = data.contractedService;
        this.price = data.price;
        this.paymentMethod = data.paymentMethod;
        this.status = data.status || 'Unassigned'; // Default to Unassigned if not provided (e.g. web booking)
        this.invoiceNumber = data.invoiceNumber;
        this.invoiceUrl = data.invoiceUrl;
        this.pdfUrl = data.pdfUrl;
        this.notes = data.notes;
        this.bookingId = data.bookingId;
        this.startTime = data.startTime;
        this.endTime = data.endTime;
        this.startLocation = data.startLocation;
        this.endLocation = data.endLocation;
    }
}
