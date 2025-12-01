import { InviteDriverSheet } from '@/components/features/admin/fleet/invite-driver-sheet';
import { BusTable } from '@/components/features/admin/fleet/bus-table';
import { BusSheet } from '@/components/features/admin/fleet/bus-sheet';
import { FirestoreBusRepository } from '@/backend/bus/infrastructure/repositories/firestore.repository';
import { getDrivers } from '@/actions/user.actions';
import { DriverList } from '@/components/features/admin/fleet/driver-list';
import { getTranslations } from 'next-intl/server';

export default async function FleetPage() {
    const busRepository = new FirestoreBusRepository();
    const buses = await busRepository.findAll();
    const drivers = await getDrivers();
    const t = await getTranslations('Admin.Fleet');

    // Serialize dates if necessary
    const serializedBuses = buses.map(bus => {
        let createdAt = bus.createdAt;
        if (createdAt && typeof createdAt === 'object' && 'toDate' in createdAt) {
            createdAt = (createdAt as any).toDate();
        }
        return {
            ...bus,
            createdAt: createdAt instanceof Date ? createdAt.toISOString() : createdAt,
        };
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
                <div className="flex gap-2">
                    <BusSheet />
                    <InviteDriverSheet />
                </div>
            </div>

            <div className="grid gap-6">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">{t('vehicles')}</h2>
                    <BusTable buses={serializedBuses} />
                </div>

                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">{t('drivers')}</h2>
                    <DriverList initialDrivers={drivers} />
                </div>
            </div>
        </div>
    );
}
