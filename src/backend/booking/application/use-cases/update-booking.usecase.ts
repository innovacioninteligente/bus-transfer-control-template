import { Booking } from '@/backend/booking/domain/entities';
import type { BookingRepository } from '@/backend/booking/domain/ports';

export class UpdateBookingUseCase {
    constructor(private readonly bookingRepository: BookingRepository) { }

    async execute(id: string, data: Partial<Omit<Booking, 'id' | 'createdAt'>>): Promise<void> {
        const existingBooking = await this.bookingRepository.findById(id);
        if (!existingBooking) {
            throw new Error(`Booking with ID ${id} not found.`);
        }

        // Merge existing data with updates
        // We recreate the object to ensure domain logic in constructor if any (currently simple)
        // But for partial updates, we might just want to update specific fields.
        // Since our repository 'save' does a merge, we can just save the updated object.
        // However, to be pure, we should load, mutate, and save.

        const updatedBooking = new Booking({
            ...existingBooking,
            ...data,
            id: existingBooking.id, // Ensure ID is preserved
            createdAt: existingBooking.createdAt // Ensure createdAt is preserved
        });

        await this.bookingRepository.save(updatedBooking);
    }
}
