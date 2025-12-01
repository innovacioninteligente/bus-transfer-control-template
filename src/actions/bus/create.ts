'use server';

import { FirestoreBusRepository } from '@/backend/bus/infrastructure/repositories/firestore.repository';
import { Bus } from '@/backend/bus/domain/entities';
import { revalidatePath } from 'next/cache';

import { Timestamp } from 'firebase-admin/firestore';

const busRepository = new FirestoreBusRepository();

export interface CreateBusInput {
    id?: string;
    plate: string;
    model: string;
    capacity: number;
    status: 'Active' | 'Maintenance' | 'Inactive';
}

export async function createBus(input: CreateBusInput) {
    try {
        let createdAt = Timestamp.now();

        if (input.id) {
            const existingBus = await busRepository.findById(input.id);
            if (existingBus) {
                createdAt = existingBus.createdAt;
            }
        }

        const bus = new Bus({
            id: input.id || crypto.randomUUID(),
            plate: input.plate,
            model: input.model,
            capacity: input.capacity,
            status: input.status,
            createdAt: createdAt,
        });

        await busRepository.save(bus);
        revalidatePath('/admin/fleet');
        return { success: true };
    } catch (error: any) {
        console.error('Error creating bus:', error);
        return { success: false, error: error.message };
    }
}
