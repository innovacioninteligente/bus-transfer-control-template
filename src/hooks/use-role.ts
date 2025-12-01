'use client';

import { useEffect, useState } from 'react';
import { onIdTokenChanged, type User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase-client';

export type UserRole = 'super-admin' | 'admin' | 'driver' | null;

export function useRole() {
    const [role, setRole] = useState<UserRole>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                try {
                    // Force token refresh to get latest claims if needed, 
                    // but usually getIdTokenResult() is enough.
                    const tokenResult = await currentUser.getIdTokenResult();
                    setRole((tokenResult.claims.role as UserRole) || null);
                } catch (error) {
                    console.error('Error getting user role:', error);
                    setRole(null);
                }
            } else {
                setRole(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { user, role, loading };
}

export function useRequireRole(requiredRole: UserRole | UserRole[], redirectTo = '/login') {
    const { user, role, loading } = useRole();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push(redirectTo);
                return;
            }

            const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
            if (role && !roles.includes(role)) {
                router.push('/unauthorized'); // Or dashboard
            }
        }
    }, [user, role, loading, requiredRole, redirectTo, router]);

    return { user, role, loading };
}
