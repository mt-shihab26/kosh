import type { ReactNode } from "react";

export const PageHeader = ({
    title,
    count,
    description,
    actions,
}: {
    title: string;
    count?: number;
    description?: string;
    actions?: ReactNode;
}) => {
    return (
        <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-xl font-semibold tracking-tight">
                    {title}
                    {count !== undefined && (
                        <span className="hidden text-muted-foreground sm:inline"> ({count})</span>
                    )}
                </h1>
                {count !== undefined && (
                    <p className="text-xs text-muted-foreground sm:hidden">
                        {count.toLocaleString()} total
                    </p>
                )}
                {description && (
                    <p className="hidden text-sm text-muted-foreground sm:block">{description}</p>
                )}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
};
