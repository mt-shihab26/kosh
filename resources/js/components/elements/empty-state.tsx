import type { RemixiconComponentType } from "@remixicon/react";

import { Link } from "@inertiajs/react";
import { Button } from "@/components/ui/button";

export const EmptyState = ({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: RemixiconComponentType;
    title: string;
    description: string;
    action?: { label: string; href: string; icon?: RemixiconComponentType };
}) => {
    return (
        <div className="flex flex-col items-center gap-3 border border-dashed p-10 text-center">
            <div className="flex size-12 items-center justify-center bg-primary/10 text-primary">
                <Icon className="size-6" />
            </div>
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
            {action && (
                <Button
                    className="mt-2 cursor-pointer"
                    variant="outline"
                    nativeButton={false}
                    render={<Link href={action.href} />}
                >
                    {action.icon && <action.icon className="size-4" />}
                    {action.label}
                </Button>
            )}
        </div>
    );
};
