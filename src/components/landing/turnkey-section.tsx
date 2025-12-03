'use client';

import { Check, CreditCard, Rocket } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function TurnkeySection() {
    const t = useTranslations('Landing.Turnkey');

    return (
        <section className="py-20 bg-background border-y">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">
                            {t('badge')}
                        </div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                            {t('title')}
                        </h2>
                        <p className="text-lg text-muted-foreground">
                            {t('description')}
                        </p>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-primary/10 rounded-lg text-primary mt-1">
                                    <Rocket className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl">{t('speed.title')}</h3>
                                    <p className="text-muted-foreground">{t('speed.description')}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-primary/10 rounded-lg text-primary mt-1">
                                    <CreditCard className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl">{t('stripe.title')}</h3>
                                    <p className="text-muted-foreground">{t('stripe.description')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-2xl opacity-20" />
                        <div className="relative bg-card border rounded-2xl p-8 shadow-xl">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b pb-4">
                                    <span className="font-semibold">{t('timeline.setup')}</span>
                                    <span className="text-sm text-muted-foreground">Day 1-3</span>
                                </div>
                                <div className="flex items-center justify-between border-b pb-4">
                                    <span className="font-semibold">{t('timeline.import')}</span>
                                    <span className="text-sm text-muted-foreground">Day 4-7</span>
                                </div>
                                <div className="flex items-center justify-between border-b pb-4">
                                    <span className="font-semibold">{t('timeline.training')}</span>
                                    <span className="text-sm text-muted-foreground">Day 8-10</span>
                                </div>
                                <div className="flex items-center justify-between pt-2">
                                    <span className="font-bold text-primary flex items-center">
                                        <Check className="mr-2 h-4 w-4" /> {t('timeline.launch')}
                                    </span>
                                    <span className="font-bold text-primary">Day 14</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
