'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { UpdateRoadmapUseCase } from '@/backend/roadmap/application/use-cases/update-roadmap.usecase';
import { revalidatePath } from 'next/cache';

const roadmapRepository = new FirestoreRoadmapRepository();
const updateRoadmapUseCase = new UpdateRoadmapUseCase(roadmapRepository);

export async function assignDriver(roadmapId: string, driverId: string) {
    try {
        await updateRoadmapUseCase.execute(roadmapId, {
            driverId,
            status: 'Pending', // Move from Unassigned to Pending
        });
        revalidatePath('/admin/roadmaps');
        return { success: true };
    } catch (error) {
        console.error("Error assigning driver:", error);
        return { success: false, error: "Failed to assign driver" };
    }
}
