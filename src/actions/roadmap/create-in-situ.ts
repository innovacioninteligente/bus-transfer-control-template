'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { revalidatePath } from 'next/cache';
import { Timestamp } from 'firebase-admin/firestore';

const roadmapRepository = new FirestoreRoadmapRepository();

interface CreateInSituInput {
    clientName: string;
    origin: string;
    destination: string;
    passengers: number;
    price?: number;
    driverId: string;
    vehicle: string;
}

export async function createInSituRoadmap(data: CreateInSituInput) {
    try {
        // In a real app, verify the session/token here.
        // For now, we trust the client-side UID (as this is a template/prototype phase).

        const newRoadmap = new Roadmap({
            documentID: `INSITU-${Date.now().toString().slice(-6)}`, // Simple ID generation
            client: { name: data.clientName },
            origin: data.origin,
            destination: data.destination,
            date: Timestamp.now(),
            passengers: data.passengers,
            vehicle: data.vehicle,
            driverId: data.driverId,
            serviceType: 'Transfer',
            contractedService: 'In Situ',
            price: data.price || 0,
            paymentMethod: 'Cash', // Default
            status: 'In Progress',
            startTime: Timestamp.now(),
        });

        await roadmapRepository.save(newRoadmap);
        revalidatePath('/driver');
        return { success: true };
    } catch (error) {
        console.error("Error creating in-situ roadmap:", error);
        return { success: false, error: "Failed to create roadmap" };
    }
}
