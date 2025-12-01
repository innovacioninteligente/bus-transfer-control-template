'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoadmapCard } from './roadmap-card';
import { CreateInSituSheet } from './create-insitu-sheet';
import { isToday, isFuture, isPast, parseISO } from 'date-fns';

interface DriverRoadmapListProps {
    roadmaps: any[];
    driver: any;
    buses: any[];
}

import { useTranslations } from 'next-intl';

// ...

export function DriverRoadmapList({ roadmaps, driver, buses }: DriverRoadmapListProps) {
    const t = useTranslations('Driver.Roadmaps');

    // ...

    return (
        <div className="relative min-h-[calc(100vh-4rem)] pb-20">
            <Tabs defaultValue="today" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                    <TabsTrigger value="today">{t('Tabs.today')} ({todayRoadmaps.length})</TabsTrigger>
                    <TabsTrigger value="upcoming">{t('Tabs.upcoming')}</TabsTrigger>
                    <TabsTrigger value="history">{t('Tabs.history')}</TabsTrigger>
                </TabsList>

                <TabsContent value="today" className="space-y-4">
                    {todayRoadmaps.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No services for today.</div>
                    ) : (
                        todayRoadmaps.map(roadmap => (
                            <RoadmapCard key={roadmap.id} roadmap={roadmap} driver={driver} />
                        ))
                    )}
                </TabsContent>

                <TabsContent value="upcoming" className="space-y-4">
                    {upcomingRoadmaps.map(roadmap => (
                        <RoadmapCard key={roadmap.id} roadmap={roadmap} driver={driver} />
                    ))}
                </TabsContent>

                <TabsContent value="history" className="space-y-4">
                    {historyRoadmaps.map(roadmap => (
                        <RoadmapCard key={roadmap.id} roadmap={roadmap} driver={driver} />
                    ))}
                </TabsContent>
            </Tabs>

            <CreateInSituSheet buses={buses} />
        </div>
    );
}
