import { Timestamp } from 'firebase-admin/firestore';

export class Bus {
    id?: string;
    plate: string;
    model: string;
    capacity: number;
    status: 'Active' | 'Maintenance' | 'Inactive';
    createdAt: Timestamp;

    constructor(data: Partial<Bus>) {
        this.id = data.id;
        this.plate = data.plate || '';
        this.model = data.model || '';
        this.capacity = data.capacity || 0;
        this.status = data.status || 'Active';
        this.createdAt = data.createdAt || Timestamp.now();
    }
}
