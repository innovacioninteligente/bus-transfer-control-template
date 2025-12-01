import { getSession } from '@/lib/auth-server';
import { getMyServices } from '@/actions/driver.actions';
import { DriverRoadmapList } from '@/components/features/driver/driver-roadmap-list';
import { redirect } from 'next/navigation';
import { FirestoreUserRepository } from '@/backend/user/infrastructure/repositories/firestore.repository';
import { DriverHeader } from '@/components/features/driver/driver-header';

import { FirestoreBusRepository } from '@/backend/bus/infrastructure/repositories/firestore.repository';

export default async function DriverPage({ params }: { params: { locale: string } }) {
    const session = await getSession();

    if (!session) {
        redirect(`/${params.locale}/login`);
    }

    // Fetch services for the logged-in driver
    const services = await getMyServices(session.uid);

    // Fetch driver profile
    const userRepository = new FirestoreUserRepository();
    const driverProfile = await userRepository.findById(session.uid);

    // Fetch buses
    const busRepository = new FirestoreBusRepository();
    const buses = await busRepository.findAll();

    // Serialize dates for Client Component
    const serializedServices = services.map(service => ({
        ...service,
        date: service.date instanceof Date ? service.date.toISOString() : service.date,
        startTime: service.startTime && 'toDate' in service.startTime ? service.startTime.toDate().toISOString() : service.startTime,
        endTime: service.endTime && 'toDate' in service.endTime ? service.endTime.toDate().toISOString() : service.endTime,
    }));

    // Serialize driver profile
    const serializedDriver = driverProfile ? {
        ...driverProfile,
        createdAt: driverProfile.createdAt.toDate().toISOString(),
    } : null;

    // Serialize buses
    const serializedBuses = buses.map(bus => ({
        ...bus,
        createdAt: bus.createdAt instanceof Date ? bus.createdAt.toISOString() : (bus.createdAt as any)?.toDate?.().toISOString() || bus.createdAt,
    }));

    return (
        <div className="min-h-screen bg-background">
            <DriverHeader driver={serializedDriver} />
            <div className="container max-w-md mx-auto p-4">
                <h1 className="text-2xl font-bold mb-6">My Roadmaps</h1>
                <DriverRoadmapList roadmaps={serializedServices} driver={serializedDriver} buses={serializedBuses} />
            </div>
        </div>
    );
}
