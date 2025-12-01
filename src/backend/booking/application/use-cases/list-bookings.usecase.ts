import { Booking } from '@/backend/booking/domain/entities';
import type { BookingRepository } from '@/backend/booking/domain/ports';

export class ListBookingsUseCase {
    constructor(private readonly bookingRepository: BookingRepository) { }

    async execute(): Promise<Booking[]> {
        return await this.bookingRepository.findAll();
    }
}
