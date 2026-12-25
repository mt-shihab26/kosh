import { Link } from "@inertiajs/react";

import { useCurrentUrl } from "@/hooks/use-current-url";
import { pagesLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";

const reportLinks = pagesLinks.find((group) => group.label === "Reports")?.links ?? [];

export const ReportLinks = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <nav
            aria-label="Reports"
            className="-mx-4 flex overflow-x-auto overflow-y-hidden border-b px-4 sm:mx-0 sm:px-0"
        >
            {reportLinks
                .flatMap((section) => section.links)
                .map((item) => {
                    const isActive = isCurrentOrParentUrl(item.href);

                    return (
                        <Link
                            key={toUrl(item.href)}
                            href={item.href}
                            prefetch
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "-mb-px flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 py-2 text-sm whitespace-nowrap transition-colors",
                                isActive
                                    ? "border-primary font-medium text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground",
                            )}
                        >
                            <item.icon className="size-4 shrink-0" />
                            {item.label}
                        </Link>
                    );
                })}
        </nav>
    );
};
