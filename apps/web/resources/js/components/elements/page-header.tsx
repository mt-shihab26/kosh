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
                        <span className="text-muted-foreground"> ({count})</span>
                    )}
                </h1>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
};
