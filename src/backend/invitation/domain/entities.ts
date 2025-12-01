import { Timestamp } from 'firebase-admin/firestore';

export type InvitationStatus = 'pending' | 'used' | 'expired';

export class Invitation {
    id?: string;
    email: string;
    role: 'driver' | 'admin';
    token: string;
    status: InvitationStatus;
    expiresAt: Timestamp;
    createdAt: Timestamp;
    usedAt?: Timestamp;

    constructor(data: Omit<Invitation, 'id'> & { id?: string }) {
        this.id = data.id;
        this.email = data.email;
        this.role = data.role;
        this.token = data.token;
        this.status = data.status;
        this.expiresAt = data.expiresAt;
        this.createdAt = data.createdAt;
        this.usedAt = data.usedAt;
    }
}
