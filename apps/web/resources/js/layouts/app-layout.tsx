import { Head } from "@inertiajs/react";
import { AppSidebarLayout as AppLayoutTemplate } from "@/layouts/app/app-sidebar-layout";
import type { TBreadcrumb } from "@/types/utils";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: TBreadcrumb[];
    children: React.ReactNode;
}) => {
    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            <Head title={title} />
            {children}
        </AppLayoutTemplate>
    );
};
