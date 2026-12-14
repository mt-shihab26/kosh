import type { ComponentProps } from "react";

import { Head } from "@inertiajs/react";
import { AppSidebarLayout } from "@/layouts/app-layout/app-sidebar-layout";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: ComponentProps<typeof AppSidebarLayout>["breadcrumbs"];
    children: React.ReactNode;
}) => {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            {children}
        </AppSidebarLayout>
    );
};
