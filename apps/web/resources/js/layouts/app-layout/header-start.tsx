import type { ComponentProps } from "react";

import { Link, usePage } from "@inertiajs/react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { mainLinks } from "@/lib/links";

import { RiArrowLeftLine } from "@remixicon/react";
import { AppLogoIcon } from "@/components/elements/app-logo-icon";

import { Breadcrumbs } from "./breadcrumbs";

/**
 * The start of the header: the logo on the tab pages, and a back arrow with the page title on every other page.
 *
 * The arrow goes to the page's parent breadcrumb, or to the dashboard when it has none, such as on the settings pages.
 */
export const HeaderStart = ({
    breadcrumbs,
}: {
    breadcrumbs: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const { name } = usePage().props.shared;
    const { isCurrentUrl } = useCurrentUrl();

    const isTabPage = mainLinks.some((link) => isCurrentUrl(link.href));
    const current = breadcrumbs.at(-1);

    if (isTabPage || !current) {
        return (
            <Link href={route("dashboard.index")} prefetch className="flex w-fit items-center gap-2">
                <div className="flex aspect-square size-8 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground">
                    <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                </div>
                <span className="hidden text-sm leading-tight font-semibold sm:inline">
                    {name}
                </span>
            </Link>
        );
    }

    const parent = breadcrumbs.at(-2);

    return (
        <div className="flex min-w-0 items-center gap-2">
            <Link
                href={parent?.href ?? route("dashboard.index")}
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
