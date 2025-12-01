'use client';

import { DriverProfileDialog } from './driver-profile-dialog';
import { LogoutButton } from '../auth/logout-button';
import { Car } from 'lucide-react';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { useTranslations } from 'next-intl';
import { LanguageToggle } from '@/components/ui/language-toggle';

interface DriverHeaderProps {
    driver: any;
}

export function DriverHeader({ driver }: DriverHeaderProps) {
    const t = useTranslations('Driver.Header');

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center justify-between px-4">
                <div className="flex items-center gap-2 font-bold">
                    <Car className="h-6 w-6" />
                    <span>{t('title')}</span>
                </div>
                <div className="flex items-center gap-2">
                    <LanguageToggle />
                    <ModeToggle />
                    <DriverProfileDialog driver={driver} />
                    <LogoutButton />
                </div>
            </div>
        </header>
    );
}
