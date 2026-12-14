import type { ComponentProps } from "react";

import { Head } from "@inertiajs/react";
import { AppSidebarLayout as AppLayoutTemplate } from "@/layouts/app/app-sidebar-layout";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: ComponentProps<typeof AppLayoutTemplate>["breadcrumbs"];
    children: React.ReactNode;
}) => {
    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            <Head title={title} />
            {children}
        </AppLayoutTemplate>
    );
};
