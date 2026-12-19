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
            <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 overflow-x-clip p-4 pb-8">
                {children}
            </div>
        </AppHeaderLayout>
    );
};
