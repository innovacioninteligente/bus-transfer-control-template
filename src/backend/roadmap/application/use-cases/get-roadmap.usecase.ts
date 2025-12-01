import { Roadmap } from '@/backend/roadmap/domain/entities';
import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';

export class GetRoadmapUseCase {
    constructor(private readonly roadmapRepository: RoadmapRepository) { }

    async execute(id: string): Promise<Roadmap | null> {
        return await this.roadmapRepository.findById(id);
    }
}
