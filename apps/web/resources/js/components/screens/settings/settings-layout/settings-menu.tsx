import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useCurrentUrl } from "@/hooks/use-current-url";
import { cn, toUrl } from "@/lib/utils";
import { pagesLinks } from "@/lib/links";

import { Fragment } from "react";
import { Link } from "@inertiajs/react";
import { RiArrowDownSLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

const settingsLinks = pagesLinks.find((group) => group.label === "Settings")?.links ?? [];

export const SettingsMenu = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    const activeGroup =
        settingsLinks.find((group) =>
            group.links.some((item) => isCurrentOrParentUrl(item.href)),
        ) ?? settingsLinks[0];
    const activeLink =
        activeGroup.links.find((item) => isCurrentOrParentUrl(item.href)) ?? activeGroup.links[0];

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
                    <span className="text-muted-foreground">{activeGroup.label} /</span>
                    {activeLink.label}
                </span>
                <RiArrowDownSLine className="size-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {settingsLinks.map((group, index) => (
                    <Fragment key={group.label}>
                        {index > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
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
                                    {item.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                    </Fragment>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
