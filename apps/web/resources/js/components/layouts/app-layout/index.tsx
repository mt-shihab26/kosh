import type { ComponentProps, ReactNode } from "react";

import { Head } from "@inertiajs/react";

import { Header } from "./header";
import { TabBar } from "./tab-bar";

export const AppLayout = ({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: ComponentProps<typeof Header>["breadcrumbs"];
    children: ReactNode;
}) => {
    return (
        <div className="flex min-h-screen w-full flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
            <Head title={title} />
            <Header breadcrumbs={breadcrumbs} />
            <main className="mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4">
                <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 overflow-x-clip p-4 pb-8">
                    {children}
                </div>
            </main>
            <TabBar />
        </div>
    );
};
