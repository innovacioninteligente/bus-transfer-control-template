'use client';

import {
    Bus,
    FileText,
    Smartphone,
    Receipt,
    Globe,
    CalendarCheck
} from 'lucide-react';
import { useTranslations } from 'next-intl';

export function FeaturesGrid() {
    const t = useTranslations('Landing.Features');

    const features = [
        {
            icon: Bus,
            key: 'fleet',
            color: 'text-blue-500'
        },
        {
            icon: FileText,
            key: 'roadmaps',
            color: 'text-green-500'
        },
        {
            icon: Smartphone,
            key: 'app',
            color: 'text-purple-500'
        },
        {
            icon: Receipt,
            key: 'billing',
            color: 'text-orange-500'
        },
        {
            icon: Globe,
            key: 'web',
            color: 'text-cyan-500'
        },
        {
            icon: CalendarCheck,
            key: 'booking',
            color: 'text-pink-500'
        }
    ];

    return (
        <section id="features" className="py-20 bg-muted/30">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                        {t('title')}
                    </h2>
                    <p className="mx-auto mt-4 max-w-[700px] text-muted-foreground md:text-xl">
                        {t('subtitle')}
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature) => (
                        <div key={feature.key} className="flex flex-col p-6 bg-card/50 backdrop-blur-sm rounded-xl shadow-sm border hover:shadow-xl hover:scale-105 transition-all duration-300">
                            <div className={`p-3 w-fit rounded-lg bg-background border mb-4 ${feature.color}`}>
                                <feature.icon className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">{t(`items.${feature.key}.title`)}</h3>
                            <p className="text-muted-foreground mb-4">
                                {t(`items.${feature.key}.description`)}
                            </p>
                            <ul className="space-y-2 mt-auto">
                                {(t.raw(`items.${feature.key}.list`) as string[]).map((item, i) => (
                                    <li key={i} className="flex items-start text-sm text-muted-foreground">
                                        <span className="mr-2 text-primary">•</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
