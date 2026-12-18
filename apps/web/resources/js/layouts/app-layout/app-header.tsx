import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ComponentProps } from "react";

import { usePage } from "@inertiajs/react";
import { useInitials } from "@/hooks/use-initials";

import { Link } from "@inertiajs/react";
import { AppLogoIcon } from "@/components/elements/app-logo-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { UserMenuContent } from "./user-menu-content";
import { Breadcrumbs } from "./breadcrumbs";
import { HeaderBalance } from "./header-balance";
import { CommandPalette } from "./command-palette";

export const AppHeader = ({
    breadcrumbs = [],
}: {
    breadcrumbs?: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const page = usePage();
    const { name, auth, cashBalances } = page.props.shared;
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-50 bg-background">
            <div className="border-b border-sidebar-border/80">
                <div className="mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:max-w-7xl">
                    <Link
                        href={route("dashboard.index")}
                        prefetch
                        className="flex w-fit items-center gap-2"
                    >
                        <div className="flex aspect-square size-8 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground">
                            <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                        </div>
                        <span className="hidden text-sm leading-tight font-semibold sm:inline">
                            {name}
                        </span>
                    </Link>

                    <HeaderBalance balances={cashBalances} />

                    <div className="flex items-center justify-end gap-1">
                        <CommandPalette />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        className="size-10 cursor-pointer p-1"
                                    />
                                }
                            >
                                <Avatar className="size-8 overflow-hidden rounded-none after:rounded-none">
                                    <AvatarImage
                                        className="rounded-none"
                                        src={auth.user?.avatar}
                                        alt={auth.user?.name}
                                    />
                                    <AvatarFallback className="rounded-none bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                                        {getInitials(auth.user?.name ?? "")}
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                {auth.user && <UserMenuContent user={auth.user} />}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b border-sidebar-border/70">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-neutral-500 md:max-w-7xl">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </header>
    );
};
