import { Booking } from '@/backend/booking/domain/entities';
import type { BookingRepository } from '@/backend/booking/domain/ports';

export class CreateBookingUseCase {
    constructor(private readonly bookingRepository: BookingRepository) { }

    async execute(data: Omit<Booking, 'id' | 'createdAt' | 'status' | 'paymentStatus'>): Promise<string> {
        const booking = new Booking(data);
        return await this.bookingRepository.save(booking);
    }
}
