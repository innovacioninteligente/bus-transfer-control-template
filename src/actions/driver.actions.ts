'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { Roadmap } from '@/backend/roadmap/domain/entities';
import { revalidatePath } from 'next/cache';

const roadmapRepository = new FirestoreRoadmapRepository();

export async function getMyServices(driverId: string) {
    const roadmaps = await roadmapRepository.findByDriverId(driverId);
    // Serialize dates
    return roadmaps.map(r => ({
        ...r,
        date: r.date.toDate(),
    }));
}

export async function markServiceAsCompleted(roadmapId: string) {
    await roadmapRepository.updateStatus(roadmapId, 'Completed');
    revalidatePath('/driver');
}
