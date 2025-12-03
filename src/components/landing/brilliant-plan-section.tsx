'use client';

import { Button } from '@/components/ui/button';
import { Lightbulb, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function BrilliantPlanSection() {
    const t = useTranslations('Landing.BrilliantPlan');
    const whatsappUrl = "https://wa.me/34691847043?text=Hola,%20tengo%20una%20idea%20brillante%20y%20necesito%20consultor%C3%ADa%20t%C3%A9cnica.";

    return (
        <section className="py-20 bg-primary/5 border-y border-primary/10">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto">
                <div className="flex flex-col md:flex-row items-center gap-12">
                    <div className="flex-1 space-y-6">
                        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-xl text-primary mb-4">
                            <Lightbulb className="h-8 w-8" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                            {t('title')}
                        </h2>
                        <h3 className="text-xl font-semibold text-muted-foreground">
                            {t('subtitle')}
                        </h3>
                        <p className="text-lg text-muted-foreground">
                            {t('description')}
                        </p>
                        <Button size="lg" className="mt-4" asChild>
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                {t('cta')} <ArrowRight className="ml-2 h-5 w-5" />
                            </a>
                        </Button>
                    </div>
                    <div className="flex-1 flex justify-center relative py-12 md:py-0">
                        <div className="absolute inset-0 m-auto w-full max-w-md aspect-square bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full blur-3xl opacity-50 -z-10" />
                        <div className="relative p-2 bg-card border rounded-2xl shadow-xl max-w-sm rotate-3 hover:rotate-0 transition-transform duration-500">
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/local-digital-eye.firebasestorage.app/o/public%2Fimages%2Fcinematic-realistic-hero-visual-that-repr.png?alt=media&token=de805ecc-0cb1-4ad3-8963-17ee7ae09637"
                                alt="Brilliant Idea Visualization"
                                className="w-full h-auto rounded-xl shadow-sm"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
