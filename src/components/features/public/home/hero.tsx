import { Button } from "@/components/ui/button";
import { Link } from "@/navigation";
import { useTranslations } from 'next-intl';

export function Hero() {
    const t = useTranslations('Index.Hero');

    return (
        <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-black">
            {/* Background Image Placeholder - In real app, use next/image with a high-quality asset */}
            <div className="absolute inset-0 z-0 opacity-50 bg-[url('https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center" />

            <div className="relative z-10 text-center px-4 max-w-4xl mx-auto space-y-6">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white" dangerouslySetInnerHTML={{ __html: t.raw('title') }} />
                <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
                    {t('subtitle')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-lg px-8" asChild>
                        <Link href="/book">{t('bookNow')}</Link>
                    </Button>
                    <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 text-lg px-8" asChild>
                        <Link href="#services">{t('ourServices')}</Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
