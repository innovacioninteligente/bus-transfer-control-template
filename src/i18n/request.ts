import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

console.log('[RequestConfig] Module loaded');

export default getRequestConfig(async ({ requestLocale }) => {
    let locale = await requestLocale;
    console.log('[RequestConfig] Callback invoked for locale:', locale);

    // Validate that the incoming `locale` parameter is valid
    if (!locale || !routing.locales.includes(locale as any)) {
        console.log('[RequestConfig] Invalid or missing locale:', locale);
        locale = routing.defaultLocale;
    }

    try {
        console.log('[RequestConfig] Loading messages for locale:', locale);
        const messages = (await import(`../../messages/${locale}.json`)).default;
        console.log('[RequestConfig] Messages loaded successfully');
        return {
            locale: locale as string,
            messages
        };
    } catch (error) {
        console.error('[RequestConfig] Error loading messages:', error);
        return {
            locale: locale as string,
            messages: {}
        };
    }
});
