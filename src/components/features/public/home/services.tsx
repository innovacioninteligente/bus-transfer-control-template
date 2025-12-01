import { Car, Plane, Trophy } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from 'next-intl';

export function Services() {
    const t = useTranslations('Index.Services');

    const services = [
        {
            title: t('items.airport.title'),
            description: t('items.airport.description'),
            icon: Plane,
        },
        {
            title: t('items.vip.title'),
            description: t('items.vip.description'),
            icon: Car,
        },
        {
            title: t('items.golf.title'),
            description: t('items.golf.description'),
            icon: Trophy,
        },
    ];

    return (
        <section id="services" className="py-20 bg-zinc-950 text-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold" dangerouslySetInnerHTML={{ __html: t.raw('title') }} />
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {services.map((service, index) => (
                        <Card key={index} className="bg-zinc-900 border-zinc-800 hover:border-amber-500/50 transition-colors duration-300">
                            <CardHeader>
                                <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center mb-4">
                                    <service.icon className="w-6 h-6 text-amber-500" />
                                </div>
                                <CardTitle className="text-xl text-white">{service.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-gray-400 text-base">
                                    {service.description}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
