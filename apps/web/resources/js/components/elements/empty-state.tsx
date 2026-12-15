import type { RemixiconComponentType } from "@remixicon/react";

export const EmptyState = ({
    icon: Icon,
    title,
    description,
}: {
    icon: RemixiconComponentType;
    title: string;
    description: string;
}) => {
    return (
        <div className="flex flex-col items-center gap-3 border border-dashed p-10 text-center">
            <div className="flex size-12 items-center justify-center bg-muted">
                <Icon className="size-6 text-muted-foreground" />
            </div>
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );
};
