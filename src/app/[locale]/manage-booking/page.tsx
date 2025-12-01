import { ManageBookingForm } from "@/components/features/public/customer/manage-booking-form";
import Header from "@/components/layout/header";
import { useTranslations } from 'next-intl';

export default function ManageBookingPage() {
    const t = useTranslations('ManageBooking');

    return (
        <div className="flex flex-col min-h-screen w-full bg-zinc-50">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-12 max-w-md">
                <div className="space-y-6">
                    <div className="text-center space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
                        <p className="text-muted-foreground">{t('subtitle')}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md border">
                        <ManageBookingForm />
                    </div>
                </div>
            </main>
        </div>
    );
}
