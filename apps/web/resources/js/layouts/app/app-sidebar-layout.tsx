import { AppContent } from "@/components/elements/app-content";
import { AppShell } from "@/components/elements/app-shell";
import { AppSidebar } from "@/components/elements/app-sidebar";
import { AppSidebarHeader } from "@/components/elements/app-sidebar-header";

import type { ReactNode } from "react";
import type { TBreadcrumb } from "@/types/utils";

export const AppSidebarLayout = ({ children, breadcrumbs = [] }: {
    children: ReactNode;
    breadcrumbs?: TBreadcrumb[];
}) => {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
};
