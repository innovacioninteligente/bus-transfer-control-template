'use server';

import { FirestoreRoadmapRepository } from '@/backend/roadmap/infrastructure/repositories/firestore.repository';
import { ListRoadmapsUseCase } from '@/backend/roadmap/application/use-cases/list-roadmaps.usecase';

const roadmapRepository = new FirestoreRoadmapRepository();
const listRoadmapsUseCase = new ListRoadmapsUseCase(roadmapRepository);

export async function getRoadmaps() {
    const roadmaps = await listRoadmapsUseCase.execute();
    return roadmaps.map(r => ({
        ...r,
        date: r.date.toDate(),
        startTime: r.startTime ? r.startTime.toDate() : undefined,
        endTime: r.endTime ? r.endTime.toDate() : undefined,
    }));
}
