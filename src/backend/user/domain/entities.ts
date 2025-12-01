import { Timestamp } from 'firebase-admin/firestore';

export type UserRole = 'super-admin' | 'admin' | 'driver';

export class User {
    uid: string;
    email: string;
    displayName: string;
    role: UserRole;
    phone?: string;
    createdAt: Timestamp;

    // Additional fields for drivers
    licenseNumber?: string;
    vehicleId?: string; // If assigned to a specific vehicle

    constructor(data: {
        uid: string;
        email: string;
        displayName: string;
        role: UserRole;
        phone?: string;
        createdAt?: Timestamp;
        licenseNumber?: string;
        vehicleId?: string;
    }) {
        this.uid = data.uid;
        this.email = data.email;
        this.displayName = data.displayName;
        this.role = data.role;
        this.phone = data.phone;
        this.createdAt = data.createdAt || Timestamp.now();
        this.licenseNumber = data.licenseNumber;
        this.vehicleId = data.vehicleId;
    }
}
