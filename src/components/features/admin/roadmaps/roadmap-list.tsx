'use client';

import { useState } from 'react';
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
import { MoreHorizontal, FileText, Truck, Edit, Eye } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';
import { GenerateInvoiceSheet } from '@/components/features/admin/invoices/generate-invoice-sheet';
import { RoadmapSheet } from '@/components/features/admin/roadmaps/create-roadmap-sheet';
import { Company } from '@/backend/company/domain/entities';
import { useRole } from '@/hooks/use-role';
import { AssignDriverSheet } from './assign-driver-sheet';
import { useTranslations } from 'next-intl';

// Define a type that matches what getRoadmaps returns (dates as Dates)
type RoadmapWithDate = {
    id?: string;
    documentID: string;
    client: { name: string };
    origin: string;
    destination: string;
    date: Date;
    status: 'Unassigned' | 'Pending' | 'In Progress' | 'Completed' | 'Invoiced' | 'Cancelled';
    price: number;
    serviceType: string;
    pdfUrl?: string; // Add optional pdfUrl
};

interface RoadmapListProps {
    initialRoadmaps: RoadmapWithDate[];
    companies: Company[];
    drivers: any[];
    buses: any[];
}

export function RoadmapList({ initialRoadmaps, companies, drivers, buses }: RoadmapListProps) {
    const [selectedRoadmap, setSelectedRoadmap] = useState<RoadmapWithDate | null>(null);
    const [isInvoiceSheetOpen, setIsInvoiceSheetOpen] = useState(false);
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
    const [isAssignSheetOpen, setIsAssignSheetOpen] = useState(false);

    const { role } = useRole();
    const t = useTranslations('Admin.Roadmaps.Table');
    const tStatus = useTranslations('Admin.Roadmaps.Status');

    const handleGenerateInvoice = (roadmap: RoadmapWithDate) => {
        setSelectedRoadmap(roadmap);
        setIsInvoiceSheetOpen(true);
    };

    const handleEditRoadmap = (roadmap: RoadmapWithDate) => {
        setSelectedRoadmap(roadmap);
        setIsEditSheetOpen(true);
    };

    const handleAssignDriver = (roadmap: RoadmapWithDate) => {
        setSelectedRoadmap(roadmap);
        setIsAssignSheetOpen(true);
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Completed': return 'default';
            case 'Invoiced': return 'secondary';
            case 'In Progress': return 'default';
            case 'Unassigned': return 'destructive';
            case 'Cancelled': return 'destructive';
            default: return 'outline';
        }
    };

    return (
        <>
            <div className="rounded-md border overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:max-w-full">
                <Table className="min-w-[800px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t('id')}</TableHead>
                            <TableHead>{t('date')}</TableHead>
                            <TableHead>{t('client')}</TableHead>
                            <TableHead>{t('route')}</TableHead>
                            <TableHead>{t('service')}</TableHead>
                            <TableHead>{t('status')}</TableHead>
                            <TableHead>{t('price')}</TableHead>
                            <TableHead className="text-right">{t('actions')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {initialRoadmaps.map((roadmap) => (
                            <TableRow key={roadmap.id}>
                                <TableCell className="font-medium">{roadmap.documentID}</TableCell>
                                <TableCell>{format(roadmap.date, 'dd/MM/yyyy HH:mm')}</TableCell>
                                <TableCell>{roadmap.client.name}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col text-sm">
                                        <span className="font-medium">{roadmap.origin}</span>
                                        <span className="text-muted-foreground text-xs">{t('to')}</span>
                                        <span className="font-medium">{roadmap.destination}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{roadmap.serviceType}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(roadmap.status) as any}>
                                        {tStatus(roadmap.status.replace(' ', ''))}
                                    </Badge>
                                </TableCell>
                                <TableCell>{roadmap.price}€</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
                                            {roadmap.status === 'Unassigned' && (
                                                <DropdownMenuItem onClick={() => handleAssignDriver(roadmap)}>
                                                    <Truck className="mr-2 h-4 w-4" /> {t('assignDriver')}
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuItem onClick={() => handleEditRoadmap(roadmap)}>
                                                <Edit className="mr-2 h-4 w-4" /> {t('editDetails')}
                                            </DropdownMenuItem>
                                            {roadmap.pdfUrl && (
                                                <DropdownMenuItem asChild>
                                                    <a href={roadmap.pdfUrl} target="_blank" rel="noopener noreferrer">
                                                        <Eye className="mr-2 h-4 w-4" /> {t('viewPdf')}
                                                    </a>
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                disabled={
                                                    roadmap.status === 'Invoiced' ||
                                                    roadmap.status !== 'Completed' ||
                                                    (role !== 'admin' && role !== 'super-admin')
                                                }
                                                onClick={() => handleGenerateInvoice(roadmap)}
                                            >
                                                <FileText className="mr-2 h-4 w-4" /> {t('generateInvoice')}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                        {initialRoadmaps.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center">
                                    {t('noRoadmaps')}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {selectedRoadmap && (
                <>
                    <GenerateInvoiceSheet
                        roadmapId={selectedRoadmap.id!}
                        open={isInvoiceSheetOpen}
                        onOpenChange={setIsInvoiceSheetOpen}
                    />
                    <RoadmapSheet
                        roadmap={selectedRoadmap as any}
                        isOpen={isEditSheetOpen}
                        onClose={() => setIsEditSheetOpen(false)}
                        buses={buses}
                        drivers={drivers}
                    />
                    <AssignDriverSheet
                        roadmapId={selectedRoadmap.id!}
                        isOpen={isAssignSheetOpen}
                        onClose={() => setIsAssignSheetOpen(false)}
                        drivers={drivers}
                    />
                </>
            )}
        </>
    );
}
