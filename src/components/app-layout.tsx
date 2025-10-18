"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Book,
    BookUser,
    ClipboardList,
    GraduationCap,
    Home,
    LayoutDashboard,
    PanelLeft,
    School,
    Users,
} from "lucide-react";
import * as React from 'react';

import {
    SidebarProvider,
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarFooter,
    SidebarTrigger,
    SidebarInset,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { CampusConnectLogo } from "@/components/icons";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/school",
    label: "School Details",
    icon: School,
  },
  {
    href: "/staff",
    label: "Staff Details",
    icon: Users,
  },
  {
    href: "/students",
    label: "Student Details",
    icon: GraduationCap,
  },
  {
    label: "Attendance",
    icon: ClipboardList,
    items: [
      { href: "/attendance/staff", label: "Staff Attendance", icon: BookUser },
      { href: "/attendance/students", label: "Student Attendance", icon: Book },
    ],
  },
  {
    href: "/reports",
    label: "Reports",
    icon: Home, // Using home as a placeholder for reports icon
  },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;
    const isSubActive = (items: { href: string }[]) => items.some(item => isActive(item.href));

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <div className="flex items-center gap-2 p-2">
                        <CampusConnectLogo className="w-8 h-8 text-primary" />
                        <span className="text-xl font-headline font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                            CampusConnect
                        </span>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu>
                        {menuItems.map((item) =>
                            item.items ? (
                                <SidebarMenuItem key={item.label} >
                                    <SidebarMenuButton
                                        
                                        isActive={isSubActive(item.items)}
                                        className="justify-start"
                                    >
                                        <div className="flex items-center gap-2">
                                            <item.icon className="w-5 h-5" />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                                        </div>
                                    </SidebarMenuButton>
                                    <SidebarMenu className="pl-4">
                                        {item.items.map((subItem) => (
                                            <SidebarMenuItem key={subItem.href}>
                                                <Link href={subItem.href} passHref>
                                                    <SidebarMenuButton
                                                        className="justify-start"
                                                        isActive={isActive(subItem.href)}
                                                    >
                                                        <subItem.icon className="w-5 h-5" />
                                                         <span className="group-data-[collapsible=icon]:hidden">{subItem.label}</span>
                                                    </SidebarMenuButton>
                                                </Link>
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarMenuItem>
                            ) : (
                                <SidebarMenuItem key={item.href}>
                                    <Link href={item.href} passHref>
                                        <SidebarMenuButton
                                            className="justify-start"
                                            isActive={isActive(item.href)}
                                            tooltip={item.label}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                                        </SidebarMenuButton>
                                    </Link>
                                </SidebarMenuItem>
                            )
                        )}
                    </SidebarMenu>
                </SidebarContent>
                <SidebarFooter>
                    {/* Optional footer content */}
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="flex h-14 items-center gap-4 border-b bg-card px-6">
                    <SidebarTrigger variant="outline" size="icon" className="md:hidden" />
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold md:text-2xl font-headline">
                            {menuItems.flatMap(i => i.items || i).find(i => i.href === pathname)?.label || "Dashboard"}
                        </h1>
                    </div>
                </header>
                <main className="flex-1 p-4 md:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
