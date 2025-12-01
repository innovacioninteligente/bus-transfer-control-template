'use client';

import { useRequireRole } from '@/hooks/use-role';
import { AdminSidebar } from '@/components/features/admin/admin-sidebar';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { LanguageToggle } from '@/components/ui/language-toggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { role, loading } = useRequireRole(['admin', 'super-admin']);

    if (loading) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>;
    }

    if (!role) return null; // Redirect handled by hook

    return (
        <SidebarProvider>
            <AdminSidebar />
            <SidebarInset>
                <header className="sticky top-0 z-10 bg-background flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <div className="font-medium">Admin Panel</div>
                    </div>
                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                        <ModeToggle />
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-2 md:p-4 pt-0 w-full max-w-[100vw] md:max-w-full overflow-hidden">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
