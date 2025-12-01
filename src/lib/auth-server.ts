import { cookies } from 'next/headers';
import { auth } from '@/lib/firebase';

export async function getSession() {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;

    if (!sessionCookie) return null;

    try {
        const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
        return decodedClaims;
    } catch (error) {
        return null;
    }
}

export async function verifyAdmin() {
    const session = await getSession();
    if (!session) {
        console.log('[verifyAdmin] No session found');
        return false;
    }

    console.log('[verifyAdmin] Session claims:', session);

    // Check for custom claims
    const isAdmin = session.role === 'admin' || session.role === 'super-admin';
    console.log(`[verifyAdmin] User role: ${session.role}, Is Admin: ${isAdmin}`);

    return isAdmin;
}
