import type { ComponentProps, ReactNode } from "react";

import { AppContent } from "@/layouts/app-layout/app-content";
import { AppHeader } from "@/components/elements/app-header";
import { AppShell } from "@/components/elements/app-shell";

const AppHeaderLayout = ({ children, breadcrumbs }: {
    children: ReactNode;
    breadcrumbs?: ComponentProps<typeof AppHeader>["breadcrumbs"];
}) => {
    return (
        <AppShell variant="header">
            <AppHeader breadcrumbs={breadcrumbs} />
            <AppContent variant="header">{children}</AppContent>
        </AppShell>
    );
};
