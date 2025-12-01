import Image from "next/image";
import { useTranslations } from 'next-intl';

export function Fleet() {
    const t = useTranslations('Index.Fleet');

    return (
        <section id="fleet" className="py-20 bg-black text-white">
            <div className="container mx-auto px-4">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-bold" dangerouslySetInnerHTML={{ __html: t.raw('title') }} />
                        <p className="text-gray-400 text-lg">
                            {t('description')}
                        </p>
                        <ul className="space-y-4 text-gray-300">
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                                {t('items.vclass')}
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                                {t('items.sprinter')}
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                                {t('items.sedan')}
                            </li>
                        </ul>
                    </div>
                    <div className="relative h-[400px] rounded-2xl overflow-hidden bg-zinc-900">
                        {/* Placeholder for Fleet Image */}
                        <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                            [Fleet Image Placeholder]
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
