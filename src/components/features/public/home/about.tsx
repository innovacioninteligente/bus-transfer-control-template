import { Button } from "@/components/ui/button";
import { Link } from "@/navigation";
import { useTranslations } from 'next-intl';

export function About() {
    const t = useTranslations('Index.About');

    return (
        <section className="py-20 bg-zinc-950 text-white border-t border-zinc-900">
            <div className="container mx-auto px-4 text-center max-w-3xl space-y-8">
                <h2 className="text-3xl md:text-4xl font-bold" dangerouslySetInnerHTML={{ __html: t.raw('title') }} />
                <p className="text-gray-400 text-lg leading-relaxed">
                    {t('description')}
                </p>
                <Button size="lg" className="bg-white text-black hover:bg-gray-200 font-semibold px-8" asChild>
                    <Link href="/contact">{t('contactUs')}</Link>
                </Button>
            </div>
        </section>
    );
}
