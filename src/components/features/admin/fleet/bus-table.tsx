'use client';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import { BusSheet } from './bus-sheet';
import { useTranslations } from 'next-intl';

interface BusTableProps {
    buses: any[];
}

export function BusTable({ buses }: BusTableProps) {
    const t = useTranslations('Admin.Fleet.BusTable');

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'default'; // primary/black
            case 'Maintenance': return 'destructive'; // red
            case 'Inactive': return 'secondary'; // gray
            default: return 'outline';
        }
    };

    return (
        <div className="rounded-md border overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:max-w-full">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('plate')}</TableHead>
                        <TableHead>{t('model')}</TableHead>
                        <TableHead>{t('capacity')}</TableHead>
                        <TableHead>{t('status')}</TableHead>
                        <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {buses.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                                No buses found. Add one to get started.
                            </TableCell>
                        </TableRow>
                    ) : (
                        buses.map((bus) => (
                            <TableRow key={bus.id}>
                                <TableCell className="font-medium">{bus.plate}</TableCell>
                                <TableCell>{bus.model}</TableCell>
                                <TableCell>{bus.capacity} Pax</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusColor(bus.status) as any}>
                                        {bus.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <BusSheet
                                        bus={bus}
                                        trigger={
                                            <Button variant="ghost" size="icon">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        }
                                    />
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
