import type { ReactNode } from "react";
import type { TBreadcrumb } from "@/types/utils";

import { AppContent } from "@/components/elements/app-content";
import { AppHeader } from "@/components/elements/app-header";
import { AppShell } from "@/components/elements/app-shell";

type AppLayoutProps = {
    children: ReactNode;
    breadcrumbs?: TBreadcrumb[];
};

export function AppHeaderLayout({ children, breadcrumbs }: AppLayoutProps) {
    return (
        <AppShell variant="header">
            <AppHeader breadcrumbs={breadcrumbs} />
            <AppContent variant="header">{children}</AppContent>
        </AppShell>
    );
}
