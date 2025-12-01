import { Roadmap } from '@/backend/roadmap/domain/entities';
import type { RoadmapRepository } from '@/backend/roadmap/domain/ports';

export class CreateRoadmapUseCase {
    constructor(private readonly roadmapRepository: RoadmapRepository) { }

    async execute(data: Omit<Roadmap, 'id' | 'status'>): Promise<string> {
        const roadmap = new Roadmap(data);
        return await this.roadmapRepository.save(roadmap);
    }
}
