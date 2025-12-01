import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default async function middleware(request: any) {
    console.log('[Middleware] Request:', request.nextUrl.pathname);
    const response = createMiddleware(routing)(request);
    return response;
}

export const config = {
    // Match only internationalized pathnames
    matcher: ['/', '/(es|en|ca|de|nl)/:path*', '/invite/:path*']
};
