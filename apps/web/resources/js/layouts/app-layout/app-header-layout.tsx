import type { ComponentProps, ReactNode } from "react";

import { AppContent } from "./app-content";
import { AppHeader } from "./app-header";
import { AppShell } from "./app-shell";
import { QuickAddButton } from "./quick-add-button";

export const AppHeaderLayout = ({
    children,
    breadcrumbs,
}: {
    children: ReactNode;
    breadcrumbs?: ComponentProps<typeof AppHeader>["breadcrumbs"];
}) => {
    return (
        <AppShell variant="header">
            <AppHeader breadcrumbs={breadcrumbs} />
            <AppContent variant="header">{children}</AppContent>
            <QuickAddButton />
        </AppShell>
    );
};
