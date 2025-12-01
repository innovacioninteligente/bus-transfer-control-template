'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

export function LandingHero() {
    const t = useTranslations('Landing.Hero');
    const locale = useLocale();

    const whatsappMessage = encodeURIComponent(t('whatsappMessage'));
    const whatsappUrl = `https://wa.me/34691847043?text=${whatsappMessage}`;

    return (
        <section className="relative py-20 md:py-32 overflow-hidden bg-background">
            <div className="container px-4 md:px-6 mx-auto relative z-10">
                <div className="flex flex-col items-center text-center space-y-8">
                    <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20">
                        {t('badge')}
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight lg:text-7xl max-w-4xl">
                        {t.rich('title', {
                            span: (chunks) => <span className="text-primary">{chunks}</span>
                        })}
                    </h1>
                    <p className="max-w-[700px] text-lg text-muted-foreground md:text-xl">
                        {t('subtitle')}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                        <Button size="lg" className="h-12 px-8 text-lg" asChild>
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                {t('ctaPrimary')} <ArrowRight className="ml-2 h-5 w-5" />
                            </a>
                        </Button>
                        <Button size="lg" variant="outline" className="h-12 px-8 text-lg" asChild>
                            <Link href="#features">
                                {t('ctaSecondary')}
                            </Link>
                        </Button>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground mt-8">
                        <div className="flex items-center">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                            {t('benefit1')}
                        </div>
                        <div className="flex items-center">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                            {t('benefit2')}
                        </div>
                        <div className="flex items-center">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                            {t('benefit3')}
                        </div>
                    </div>
                </div>
            </div>

            {/* Abstract Background Elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
        </section>
    );
}
