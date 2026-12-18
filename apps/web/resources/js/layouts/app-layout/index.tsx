import type { ComponentProps } from "react";

import { Head } from "@inertiajs/react";
import { cn } from "@/lib/utils";
import { AppHeaderLayout } from "./app-header-layout";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    size = "default",
    children,
}: {
    title: string;
    breadcrumbs?: ComponentProps<typeof AppHeaderLayout>["breadcrumbs"];
    size?: "default" | "narrow";
    children: React.ReactNode;
}) => {
    return (
        <AppHeaderLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div
                className={cn(
                    "mx-auto flex w-full min-w-0 flex-col gap-6 overflow-x-clip p-4",
                    size === "narrow" ? "max-w-xl" : "max-w-7xl",
                )}
            >
                {children}
            </div>
        </AppHeaderLayout>
    );
};
