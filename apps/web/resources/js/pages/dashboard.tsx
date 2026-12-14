import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { PlaceholderPattern } from "@/components/ui/placeholder-pattern";
import { TotalBalance } from "@/components/elements/total-balance";

const Dashboard = ({ balances }: { balances: ComponentProps<typeof TotalBalance>["balances"] }) => {
    return (
        <AppLayout
            title="Dashboard"
            breadcrumbs={[
                {
                    title: "Dashboard",
                    href: route("dashboard.index"),
                },
            ]}
        >
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="relative flex aspect-video flex-col justify-end overflow-hidden border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <TotalBalance balances={balances} />
                    </div>
                    <div className="relative aspect-video overflow-hidden border border-sidebar-border/70 dark:border-sidebar-border">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </div>
                    <div className="relative aspect-video overflow-hidden border border-sidebar-border/70 dark:border-sidebar-border">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </div>
                </div>
                <div className="relative min-h-screen flex-1 overflow-hidden border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
                    <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                </div>
            </div>
        </AppLayout>
    );
};

export default Dashboard;
