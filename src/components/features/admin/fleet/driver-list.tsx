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
import { MoreHorizontal, UserCog } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';

type DriverWithDate = {
    uid: string;
    email: string;
    displayName: string;
    phone?: string;
    createdAt: Date;
    licenseNumber?: string;
};

interface DriverListProps {
    initialDrivers: DriverWithDate[];
}

import { useTranslations } from 'next-intl';

// ...

export function DriverList({ initialDrivers }: DriverListProps) {
    const t = useTranslations('Admin.Fleet.DriverTable');

    return (
        <div className="rounded-md border overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:max-w-full">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('name')}</TableHead>
                        <TableHead>{t('email')}</TableHead>
                        <TableHead>{t('phone')}</TableHead>
                        <TableHead>{t('license')}</TableHead>
                        <TableHead>{t('joined')}</TableHead>
                        <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {initialDrivers.map((driver) => (
                        <TableRow key={driver.uid}>
                            <TableCell className="font-medium">{driver.displayName}</TableCell>
                            <TableCell>{driver.email}</TableCell>
                            <TableCell>{driver.phone || '-'}</TableCell>
                            <TableCell>{driver.licenseNumber || '-'}</TableCell>
                            <TableCell>{format(driver.createdAt, 'dd/MM/yyyy')}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem>
                                            <UserCog className="mr-2 h-4 w-4" /> Edit Profile
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {initialDrivers.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No drivers found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
