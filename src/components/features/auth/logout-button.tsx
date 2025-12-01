'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from '@/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';
import { deleteSession } from '@/actions/auth/session';
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

export function SidebarLogoutButton() {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await signOut(auth); // Client-side logout
            await deleteSession(); // Server-side logout
            router.push('/login');
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                <LogOut />
                <span>Logout</span>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

export function LogoutButton() {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await signOut(auth); // Client-side logout
            await deleteSession(); // Server-side logout
            router.push('/login');
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full text-destructive hover:text-destructive hover:bg-destructive/10">
            <LogOut className="h-5 w-5" />
        </Button>
    );
}
