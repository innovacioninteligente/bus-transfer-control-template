'use client';

import { useState } from 'react';
import { RoadmapList } from '@/components/features/admin/roadmaps/roadmap-list';
import { RoadmapSheet } from '@/components/features/admin/roadmaps/create-roadmap-sheet';
import { Button } from '@/components/ui/button';
import { Truck } from 'lucide-react';
import { Company } from '@/backend/company/domain/entities';

interface RoadmapsViewProps {
    roadmaps: any[];
    companies: Company[];
    drivers: any[];
    buses: any[];
}

export function RoadmapsView({ roadmaps, companies, drivers, buses }: RoadmapsViewProps) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Roadmaps</h1>
                    <p className="text-muted-foreground">
                        Manage your transport services and generate invoices.
                    </p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Truck className="mr-2 h-4 w-4" />
                    New Roadmap
                </Button>
            </div>

            <RoadmapList initialRoadmaps={roadmaps} companies={companies} drivers={drivers} buses={buses} />

            <RoadmapSheet
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                buses={buses}
                drivers={drivers}
            />
        </div>
    );
}
