import { AppSidebarLayout as AppLayoutTemplate } from "@/layouts/app/app-sidebar-layout";
import type { TBreadcrumb } from "@/types";

export function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: TBreadcrumb[];
    children: React.ReactNode;
}) {
    return <AppLayoutTemplate breadcrumbs={breadcrumbs}>{children}</AppLayoutTemplate>;
}
