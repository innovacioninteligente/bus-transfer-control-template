'use client';

import { Clock, MapPin, FileText, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function TimeTrackingSection() {
    const t = useTranslations('Landing.TimeTracking');

    const features = [
        {
            icon: Clock,
            key: 'clockIn',
            color: 'text-blue-500'
        },
        {
            icon: MapPin,
            key: 'geolocation',
            color: 'text-red-500'
        },
        {
            icon: FileText,
            key: 'reports',
            color: 'text-amber-500'
        },
        {
            icon: ShieldCheck,
            key: 'compliance',
            color: 'text-green-500'
        }
    ];

    return (
        <section className="py-20 bg-slate-50 dark:bg-slate-900/50">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">
                        {t('title')}
                    </h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature) => (
                        <div key={feature.key} className="flex flex-col items-center text-center p-6 bg-background rounded-xl shadow-sm border hover:shadow-md transition-all">
                            <div className={`p-4 rounded-full bg-muted mb-4 ${feature.color}`}>
                                <feature.icon className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">{t(`features.${feature.key}.title`)}</h3>
                            <p className="text-muted-foreground text-sm">
                                {t(`features.${feature.key}.description`)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
