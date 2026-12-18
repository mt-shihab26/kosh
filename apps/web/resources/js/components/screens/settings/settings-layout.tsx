import type { ReactNode } from "react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

import { Fragment } from "react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { settingsLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiArrowDownSLine } from "@remixicon/react";

const settingsGroups = [...new Set(settingsLinks.map((item) => item.group))].map((group) => ({
    title: group,
    links: settingsLinks.filter((item) => item.group === group),
}));

const SettingsSidebar = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <nav aria-label="Settings" className="hidden space-y-6 md:block">
            {settingsGroups.map((group) => (
                <div key={group.title} className="space-y-1">
                    <p className="px-3 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        {group.title}
                    </p>
                    {group.links.map((item) => {
                        const isActive = isCurrentOrParentUrl(item.href);

                        return (
                            <Link
                                key={toUrl(item.href)}
                                href={item.href}
                                prefetch
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "flex cursor-pointer items-center gap-2.5 border-l-2 px-3 py-2 text-sm transition-colors",
                                    isActive
                                        ? "border-primary bg-muted font-medium text-foreground"
                                        : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                )}
                            >
                                <item.icon className="size-4 shrink-0" />
                                {item.title}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
};

const SettingsMenu = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    const activeLink = settingsLinks.find((item) => isCurrentOrParentUrl(item.href)) ?? settingsLinks[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="outline"
                        className="w-full cursor-pointer justify-between md:hidden"
                        aria-label="Settings sections"
                    />
                }
            >
                <span className="flex items-center gap-2">
                    <activeLink.icon className="size-4" />
                    <span className="text-muted-foreground">{activeLink.group} /</span>
                    {activeLink.title}
                </span>
                <RiArrowDownSLine className="size-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {settingsGroups.map((group, index) => (
                    <Fragment key={group.title}>
                        {index > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>{group.title}</DropdownMenuLabel>
                            {group.links.map((item) => (
                                <DropdownMenuItem
                                    key={toUrl(item.href)}
                                    className={cn(
                                        "cursor-pointer",
                                        item === activeLink && "bg-muted text-foreground",
                                    )}
                                    render={<Link href={item.href} prefetch />}
                                >
                                    <item.icon className="size-4" />
                                    {item.title}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                    </Fragment>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export const SettingsLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="mx-auto grid w-full max-w-4xl gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
            <aside className="md:sticky md:top-20 md:self-start">
                <SettingsSidebar />
                <SettingsMenu />
            </aside>

            <section className="min-w-0 space-y-12">{children}</section>
        </div>
    );
};
