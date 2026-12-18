import type { ReactNode } from "react";

import { usePage } from "@inertiajs/react";

import { SidebarProvider } from "@/components/ui/sidebar";

type TAppVariant = "header" | "sidebar";

export const AppShell = ({
    children,
    variant = "sidebar",
}: {
    children: ReactNode;
    variant?: TAppVariant;
}) => {
    const isOpen = usePage().props.shared.sidebarOpen;

    if (variant === "header") {
        return (
            <div className="flex min-h-screen w-full flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
                {children}
            </div>
        );
    }

    return <SidebarProvider defaultOpen={isOpen}>{children}</SidebarProvider>;
};
