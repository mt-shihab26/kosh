import type { RemixiconComponentType } from "@remixicon/react";

import { Link } from "@inertiajs/react";
import { RiAddLine } from "@remixicon/react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { mainLinks } from "@/lib/links";
import { cn } from "@/lib/utils";

const Tab = ({
    title,
    href,
    icon: Icon,
    isActive,
}: {
    title: string;
    href: string;
    icon: RemixiconComponentType;
    isActive: boolean;
}) => {
    return (
        <Link
            href={href}
            prefetch
            aria-current={isActive ? "page" : undefined}
            className={cn(
                "relative flex flex-col items-center justify-center gap-1 text-xs transition-colors hover:bg-muted/50",
                isActive ? "font-medium text-foreground" : "text-muted-foreground",
            )}
        >
            {isActive && <span className="absolute inset-x-4 top-0 h-0.5 bg-foreground" />}
            <Icon className="size-5 text-foreground" />
            {title}
        </Link>
    );
};

export const AppTabBar = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const accountId = route().current("accounts.show") ? route().params.account : undefined;

    const tabs = mainLinks.map((link) => ({ ...link, isActive: isCurrentOrParentUrl(link.href) }));

    return (
        <>
            <div className="h-20" aria-hidden />
            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border/80 bg-background pb-[env(safe-area-inset-bottom)]"
            >
                <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
                    {tabs.slice(0, 2).map((tab) => (
                        <Tab key={tab.title} {...tab} />
                    ))}
                    <div className="flex items-center justify-center">
                        <Link
                            href={route("transactions.create", accountId ? { account: accountId } : {})}
                            aria-label="New transaction"
                            className="flex size-12 items-center justify-center bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
                        >
                            <RiAddLine className="size-6" />
                        </Link>
                    </div>
                    {tabs.slice(2).map((tab) => (
                        <Tab key={tab.title} {...tab} />
                    ))}
                </div>
            </nav>
        </>
    );
};
