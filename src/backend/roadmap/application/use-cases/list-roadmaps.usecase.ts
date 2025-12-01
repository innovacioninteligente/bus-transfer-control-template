import { Roadmap } from '@/backend/roadmap/domain/entities';
import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';

export class ListRoadmapsUseCase {
    constructor(private readonly roadmapRepository: RoadmapRepository) { }

    async execute(): Promise<Roadmap[]> {
        return await this.roadmapRepository.findAll();
    }
}
