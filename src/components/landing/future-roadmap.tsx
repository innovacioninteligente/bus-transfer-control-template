'use client';

import { Clock, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function FutureRoadmap() {
    const t = useTranslations('Landing.Future');

    return (
        <section className="py-20 bg-slate-900 text-white">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto text-center">
                <div className="max-w-3xl mx-auto space-y-8">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                        {t('title')}
                    </h2>
                    <p className="text-slate-300 text-lg">
                        {t('subtitle')}
                    </p>

                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 backdrop-blur-sm">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                            <div className="p-4 bg-blue-500/20 rounded-full text-blue-400">
                                <Clock className="h-10 w-10" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-2xl font-bold flex items-center gap-2">
                                    {t('feature.title')}
                                    <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">Coming Soon</span>
                                </h3>
                                <p className="text-slate-400 mt-2">
                                    {t('feature.description')}
                                </p>
                                <div className="flex items-center gap-2 mt-4 text-sm text-green-400">
                                    <ShieldCheck className="h-4 w-4" />
                                    {t('feature.compliance')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
