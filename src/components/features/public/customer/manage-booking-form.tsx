'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useRouter } from '@/navigation';
import { useTranslations } from 'next-intl';

export function ManageBookingForm() {
    const t = useTranslations('ManageBooking.Form');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate lookup
        await new Promise(resolve => setTimeout(resolve, 1000));
        setLoading(false);
        // Redirect to booking details (mock ID)
        router.push('/manage-booking/BK-123456');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="reference">{t('reference')}</Label>
                <Input id="reference" placeholder={t('referencePlaceholder')} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">{t('email')}</Label>
                <Input id="email" type="email" placeholder={t('emailPlaceholder')} required />
            </div>
            <Button type="submit" className="w-full bg-black text-white hover:bg-zinc-800" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t('submit')}
            </Button>
        </form>
    );
}
