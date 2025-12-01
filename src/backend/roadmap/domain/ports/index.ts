import type { Roadmap } from '../entities';

export interface RoadmapRepository {
    save(roadmap: Roadmap): Promise<string>;
    findById(id: string): Promise<Roadmap | null>;
    findAll(): Promise<Roadmap[]>;
    findByDriverId(driverId: string): Promise<Roadmap[]>;
    findByDateRange(start: Date, end: Date): Promise<Roadmap[]>;
    updateStatus(id: string, status: Roadmap['status']): Promise<void>;
}
