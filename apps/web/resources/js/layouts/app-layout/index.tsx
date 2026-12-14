import type { ComponentProps } from "react";

import { Head } from "@inertiajs/react";
import { AppHeaderLayout } from "./app-header-layout";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: ComponentProps<typeof AppHeaderLayout>["breadcrumbs"];
    children: React.ReactNode;
}) => {
    return (
        <AppHeaderLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            {children}
        </AppHeaderLayout>
    );
};
