import { Roadmap } from '@/backend/roadmap/domain/entities';
import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';

export class UpdateRoadmapUseCase {
    constructor(private readonly roadmapRepository: RoadmapRepository) { }

    async execute(id: string, data: Partial<Omit<Roadmap, 'id'>>): Promise<void> {
        const existingRoadmap = await this.roadmapRepository.findById(id);
        if (!existingRoadmap) {
            throw new Error(`Roadmap with ID ${id} not found.`);
        }

        const updatedRoadmap = new Roadmap({
            ...existingRoadmap,
            ...data,
            id: existingRoadmap.id
        });

        await this.roadmapRepository.save(updatedRoadmap);
    }
}
