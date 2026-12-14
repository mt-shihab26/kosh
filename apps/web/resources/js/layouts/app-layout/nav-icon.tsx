import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export const NavIcon = ({ icon: Icon, className }: { icon: LucideIcon; className?: string }) => {
    return (
        <span
            className={cn(
                "flex size-7 shrink-0 items-center justify-center bg-muted text-foreground",
                className,
            )}
        >
            <Icon className="size-4" />
        </span>
    );
};
