import type { ReactNode } from "react";
import type { TColor } from "@/types/enums";

import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { RiHashtag } from "@remixicon/react";

export const TagBadge = ({
    name,
    color,
    className,
    children,
}: {
    name: string;
    color: TColor | null;
    className?: string;
    children?: ReactNode;
}) => {
    return (
        <span
            className={cn(
                "inline-flex max-w-full items-center gap-0.5 px-1.5 py-0.5 text-xs",
                color ? COLORS[color].tint : "bg-primary/10 text-primary dark:bg-primary/15",
                className,
            )}
        >
            <RiHashtag className="size-3 shrink-0" />
            <span className="truncate">{name}</span>
            {children}
        </span>
    );
};
