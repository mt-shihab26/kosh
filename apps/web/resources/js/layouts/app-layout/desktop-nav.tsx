import { useCurrentUrl } from "@/hooks/use-current-url";
import { navSections, tabLinks } from "@/lib/links";
import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { withRememberedQuery } from "@/lib/remembered-query";
import { RiArrowDownSLine } from "@remixicon/react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const itemClassName =
    "flex h-10 cursor-pointer items-center gap-2 border-b-2 px-3 text-sm whitespace-nowrap transition-colors";

export const DesktopNav = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const links = tabLinks.filter((link) => link.href !== route("more.index"));

    return (
        <nav aria-label="Pages" className="hidden border-b border-sidebar-border/80 md:block">
            <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4">
                {links.map((link) => {
                    const isActive = isCurrentOrParentUrl(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={withRememberedQuery(link.href)}
                            prefetch
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                itemClassName,
                                isActive
                                    ? "border-primary font-medium text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground",
                            )}
                        >
                            <link.icon className="size-4" />
                            {link.title}
                        </Link>
                    );
                })}

                {navSections.map((section) => {
                    const isActive = section.links.some(
                        (link) => link.href !== route("budgets.index") && isCurrentOrParentUrl(link.href),
                    );

                    return (
                        <DropdownMenu key={section.title}>
                            <DropdownMenuTrigger
                                className={cn(
                                    itemClassName,
                                    isActive
                                        ? "border-primary font-medium text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground",
                                )}
                            >
                                {section.title}
                                <RiArrowDownSLine className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-52" align="start">
                                {section.links.map((link) => (
                                    <DropdownMenuItem
                                        key={link.href}
                                        render={
                                            <Link
                                                className="block w-full cursor-pointer"
                                                href={link.href}
                                                prefetch
                                            />
                                        }
                                    >
                                        <link.icon className="mr-2 size-4" />
                                        {link.title}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                })}
            </div>
        </nav>
    );
};
