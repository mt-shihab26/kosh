import type { RemixiconComponentType } from "@remixicon/react";

import { withRememberedQuery } from "@/lib/remembered-query";
import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";

export const Tab = ({
    title,
    shortTitle,
    href,
    icon: Icon,
    isActive,
}: {
    title: string;
    shortTitle: string;
    href: string;
    icon: RemixiconComponentType;
    isActive: boolean;
}) => {
    return (
        <Link
            href={withRememberedQuery(href)}
            prefetch
            aria-label={title}
            aria-current={isActive ? "page" : undefined}
            className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 [-webkit-tap-highlight-color:transparent] text-[10px] tracking-tight transition-colors hover:bg-muted/50 min-[400px]:text-xs min-[400px]:tracking-normal",
                isActive ? "font-medium text-primary" : "text-muted-foreground",
            )}
        >
            {isActive && <span className="absolute inset-x-4 top-0 h-0.5 bg-primary" />}
            <Icon className={cn("size-5", isActive ? "text-primary" : "text-foreground")} />
            <span className="max-w-full truncate sm:hidden">{shortTitle}</span>
            <span className="hidden max-w-full truncate sm:inline">{title}</span>
        </Link>
    );
};
