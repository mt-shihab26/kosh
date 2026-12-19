import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const DetailList = ({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) => {
    return <dl className={cn("flex flex-col divide-y border", className)}>{children}</dl>;
};

export const DetailRow = ({
    label,
    children,
    className,
    valueClassName,
}: {
    label: string;
    children: ReactNode;
    className?: string;
    valueClassName?: string;
}) => {
    return (
        <div className={cn("flex items-start justify-between gap-4 px-4 py-3 text-sm", className)}>
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className={cn("min-w-0 text-right break-words", valueClassName)}>{children}</dd>
        </div>
    );
};
