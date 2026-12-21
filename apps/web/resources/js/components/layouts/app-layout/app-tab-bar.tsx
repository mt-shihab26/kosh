import type { RemixiconComponentType } from "@remixicon/react";

import { useCurrentUrl } from "@/hooks/use-current-url";
import { moreLinks } from "@/lib/links";
import { withRememberedQuery } from "@/lib/remembered-query";
import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiAddLine } from "@remixicon/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { RiArrowLeftRightLine, RiFundsLine, RiLayoutGridLine, RiMenuLine } from "@remixicon/react";

const tabLinks = [
    {
        title: "Dashboard",
        shortTitle: "Home",
        href: route("dashboard.index"),
        icon: RiLayoutGridLine,
    },
    {
        title: "Transactions",
        shortTitle: "Transactions",
        href: route("transactions.index"),
        icon: RiArrowLeftRightLine,
    },
    {
        title: "Budgets",
        shortTitle: "Budgets",
        href: route("budgets.index"),
        icon: RiFundsLine,
    },
    {
        title: "More",
        shortTitle: "More",
        href: route("more.index"),
        icon: RiMenuLine,
    },
];

const Tab = ({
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

export const AppTabBar = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const accountId = route().current("accounts.show") ? route().params.account : undefined;

    const [home, transactions, budgets, more] = tabLinks;
    const isInMore = moreLinks
        .flatMap((group) => group.links)
        .flatMap((section) => section.links)
        .some((link) => link.href !== budgets.href && isCurrentOrParentUrl(link.href));
    const tabs = [home, transactions, budgets].map((link) => ({
        ...link,
        isActive: isCurrentOrParentUrl(link.href),
    }));
    const moreTab = { ...more, isActive: isInMore || isCurrentOrParentUrl(more.href) };

    return (
        <>
            <div className="h-[calc(5rem+env(safe-area-inset-bottom))]" aria-hidden />
            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border/80 bg-background pb-[env(safe-area-inset-bottom)]"
            >
                <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
                    {tabs.slice(0, 2).map((tab) => (
                        <Tab key={tab.title} {...tab} />
                    ))}
                    <div className="flex items-center justify-center">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Link
                                        href={route(
                                            "transactions.create",
                                            accountId ? { account: accountId } : {},
                                        )}
                                        aria-label="New transaction"
                                        className="flex size-12 items-center justify-center bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
                                    />
                                }
                            >
                                <RiAddLine className="size-6" />
                            </TooltipTrigger>
                            <TooltipContent>New transaction</TooltipContent>
                        </Tooltip>
                    </div>
                    <Tab {...tabs[2]} />
                    <Tab {...moreTab} />
                </div>
            </nav>
        </>
    );
};
