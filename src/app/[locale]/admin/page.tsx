import { useTranslations } from 'next-intl';

export default function AdminPage() {
    const t = useTranslations('Admin.Dashboard');

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">{t('title')}</h1>
            <div className="grid gap-4 md:grid-cols-3">
                <div className="p-6 bg-card rounded-lg border shadow-sm">
                    <h3 className="font-semibold text-lg">{t('pendingRoadmaps')}</h3>
                    <p className="text-3xl font-bold mt-2">0</p>
                </div>
                <div className="p-6 bg-card rounded-lg border shadow-sm">
                    <h3 className="font-semibold text-lg">{t('invoicesIssued')}</h3>
                    <p className="text-3xl font-bold mt-2">0</p>
                </div>
                <div className="p-6 bg-card rounded-lg border shadow-sm">
                    <h3 className="font-semibold text-lg">{t('activeDrivers')}</h3>
                    <p className="text-3xl font-bold mt-2">0</p>
                </div>
            </div>
        </div>
    );
}
