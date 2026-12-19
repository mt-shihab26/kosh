import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { withRememberedQuery } from "@/lib/remembered-query";

import { RiArrowLeftLine } from "@remixicon/react";

import { Breadcrumbs } from "./breadcrumbs";

export const HeaderStart = ({
    breadcrumbs,
}: {
    breadcrumbs: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const { isCurrentUrl } = useCurrentUrl();
    const current = breadcrumbs.at(-1);

    if (!current) {
        return <div className="hidden sm:block" />;
    }

    if (isCurrentUrl(route("dashboard.index"))) {
        return (
            <div className="hidden min-w-0 sm:block">
                <span className="truncate text-sm leading-tight font-semibold">
                    {current.title}
                </span>
            </div>
        );
    }

    const parent = breadcrumbs.at(-2);

    return (
        <div className="flex min-w-0 shrink-0 items-center gap-2">
            <Link
                href={withRememberedQuery(parent?.href ?? route("dashboard.index"))}
                prefetch
                aria-label={`Back to ${parent?.title ?? "Dashboard"}`}
                title={`Back to ${parent?.title ?? "Dashboard"}`}
                className="flex size-8 shrink-0 items-center justify-center bg-muted text-foreground transition-colors hover:bg-muted/70"
            >
                <RiArrowLeftLine className="size-5" />
            </Link>
            <span className="hidden truncate text-sm leading-tight font-semibold sm:inline">
                {current.title}
            </span>
        </div>
    );
};
