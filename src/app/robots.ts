import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin/', '/driver/', '/invoices/'],
        },
        sitemap: 'https://bustransfercontrol.com/sitemap.xml',
    };
}
