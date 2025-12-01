import type { Booking } from '../entities';

export interface BookingRepository {
    save(booking: Booking): Promise<string>;
    findById(id: string): Promise<Booking | null>;
    findByReference(ref: string): Promise<Booking | null>;
    findAll(): Promise<Booking[]>;
    updateStatus(id: string, status: Booking['status']): Promise<void>;
}
