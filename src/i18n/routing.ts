import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

console.log('[Routing] Defining routing...');
export const routing = defineRouting({
    // A list of all locales that are supported
    locales: ['en', 'es', 'ca', 'de', 'nl'],

    // Used when no locale matches
    defaultLocale: 'es'
});

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter } =
    createNavigation(routing);
