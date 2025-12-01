'use client';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Calendar, CreditCard, LayoutDashboard, Truck, Users } from 'lucide-react';
import { Link, usePathname } from '@/navigation';
import { SidebarLogoutButton } from '@/components/features/auth/logout-button';
import { useTranslations } from 'next-intl';

export function AdminSidebar() {
    const pathname = usePathname();
    const t = useTranslations('Admin.Sidebar');

    const items = [
        {
            title: t('dashboard'),
            url: '/admin',
            icon: LayoutDashboard,
        },
        {
            title: t('roadmaps'),
            url: '/admin/roadmaps',
            icon: Calendar,
        },
        {
            title: t('billing'),
            url: '/admin/billing',
            icon: CreditCard,
        },
        {
            title: t('fleet'),
            url: '/admin/fleet',
            icon: Truck,
        },
        {
            title: t('users'),
            url: '/admin/users',
            icon: Users,
        },
    ];

    return (
        <Sidebar>
            <SidebarHeader>
                <div className="px-4 py-2 text-xl font-bold">{t('title')}</div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>{t('management')}</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.url}>
                                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                                        <Link href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarLogoutButton />
                </SidebarMenu>
                <div className="p-4 text-xs text-muted-foreground">
                    v1.0.0
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
