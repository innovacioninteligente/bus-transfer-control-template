import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://bustransfercontrol.com';
    const locales = ['en', 'es', 'ca', 'de', 'nl'];
    const paths = ['', '/book', '/manage-booking'];

    const sitemap: MetadataRoute.Sitemap = [];

    paths.forEach(path => {
        locales.forEach(locale => {
            sitemap.push({
                url: `${baseUrl}/${locale}${path}`,
                lastModified: new Date(),
                changeFrequency: 'daily',
                priority: path === '' ? 1 : 0.8,
            });
        });
    });

    return sitemap;
}
