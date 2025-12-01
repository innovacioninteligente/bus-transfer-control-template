import { getRoadmaps } from '@/actions/roadmap/list';
import { getAllCompanies } from '@/actions/company.actions';
import { getDrivers } from '@/actions/user.actions';
import { RoadmapsView } from './roadmaps-view';

import { FirestoreBusRepository } from '@/backend/bus/infrastructure/repositories/firestore.repository';

export default async function RoadmapsPage() {
    const roadmaps = await getRoadmaps();
    const companies = await getAllCompanies();
    const drivers = await getDrivers();

    const busRepository = new FirestoreBusRepository();
    const buses = await busRepository.findAll();

    // Serialize buses
    const serializedBuses = buses.map(bus => ({
        ...bus,
        createdAt: bus.createdAt instanceof Date ? bus.createdAt.toISOString() : (bus.createdAt as any)?.toDate?.().toISOString() || bus.createdAt,
    }));

    return <RoadmapsView roadmaps={roadmaps} companies={companies} drivers={drivers} buses={serializedBuses} />;
}
