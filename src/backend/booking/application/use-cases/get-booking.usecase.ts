import { Booking } from '@/backend/booking/domain/entities';
import type { BookingRepository } from '@/backend/booking/domain/ports';

export class GetBookingUseCase {
    constructor(private readonly bookingRepository: BookingRepository) { }

    async execute(id: string): Promise<Booking | null> {
        return await this.bookingRepository.findById(id);
    }
}
