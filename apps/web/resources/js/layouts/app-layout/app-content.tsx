import type { ComponentProps } from "react";

import { SidebarInset } from "@/components/ui/sidebar";

type TAppVariant = "header" | "sidebar";

export const AppContent = ({
    variant = "sidebar",
    children,
    ...props
}: ComponentProps<"main"> & {
    variant?: TAppVariant;
}) => {
    if (variant === "sidebar") {
        return <SidebarInset {...props}>{children}</SidebarInset>;
    }

    return (
        <main
            className="mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl"
            {...props}
        >
            {children}
        </main>
    );
};
