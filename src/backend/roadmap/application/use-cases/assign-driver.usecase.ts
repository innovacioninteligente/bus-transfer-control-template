import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';

export class AssignDriverUseCase {
    constructor(private readonly roadmapRepository: RoadmapRepository) { }

    async execute(roadmapId: string, driverId: string): Promise<void> {
        const roadmap = await this.roadmapRepository.findById(roadmapId);
        if (!roadmap) {
            throw new Error(`Roadmap with ID ${roadmapId} not found.`);
        }

        // In a real app, we might verify if the driver exists via UserRepository
        // For now, we assume valid driverId is passed or validated at controller level

        // We use the update method. 
        // Since we don't have a specific 'assignDriver' method in repository, 
        // we fetch, modify, and save.

        const updatedRoadmap = { ...roadmap, driverId };
        // Re-instantiate to ensure validity
        // const entity = new Roadmap(updatedRoadmap); 
        // Actually, we can just use the UpdateRoadmapUseCase logic or direct save if we had the entity.
        // But let's use the repository's save which merges.

        // Ideally we should use UpdateRoadmapUseCase, but this is a specific business action.
        // Let's just update the field.

        // We need to cast or construct properly.
        // Since we are inside the backend, we can construct the object.

        // Note: The repository 'save' expects a Roadmap object. 
        // Let's assume we can just update the specific field if we had a partial update method, 
        // but our port defines 'save(roadmap: Roadmap)'.

        roadmap.driverId = driverId;
        await this.roadmapRepository.save(roadmap);
    }
}
