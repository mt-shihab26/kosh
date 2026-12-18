import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ComponentProps } from "react";

import { Link, usePage } from "@inertiajs/react";
import { useInitials } from "@/hooks/use-initials";

import { AppLogoIcon } from "@/components/elements/app-logo-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { UserMenuContent } from "./user-menu-content";
import { Breadcrumbs } from "./breadcrumbs";
import { HeaderStart } from "./header-start";
import { HeaderBalance } from "./header-balance";
import { CommandPalette } from "./command-palette";
import { NotificationBell } from "./notification-bell";

export const AppHeader = ({
    breadcrumbs = [],
}: {
    breadcrumbs?: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const page = usePage();
    const { auth, cashBalances, name } = page.props.shared;
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-50 bg-background">
            <div className="border-b border-sidebar-border/80">
                <div className="mx-auto flex h-16 items-center gap-2 px-4 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:max-w-7xl">
                    <HeaderStart breadcrumbs={breadcrumbs} />

                    <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
                        <Link
                            href={route("dashboard.index")}
                            prefetch
                            aria-label={`${name} home`}
                            title={name}
                            className="flex aspect-square size-9 shrink-0 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground"
                        >
                            <AppLogoIcon className="size-5 fill-current text-sidebar-primary-foreground" />
                        </Link>
                        <div className="flex min-w-0 flex-1 justify-center sm:flex-none">
                            <HeaderBalance balances={cashBalances} />
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end sm:gap-1">
                        <CommandPalette />
                        <NotificationBell />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        className="size-9 cursor-pointer p-1 sm:size-10"
                                    />
                                }
                            >
                                <Avatar className="size-8 overflow-hidden rounded-none after:rounded-none">
                                    <AvatarImage
                                        className="rounded-none"
                                        src={auth.user?.avatar}
                                        alt={auth.user?.name}
                                    />
                                    <AvatarFallback className="rounded-none bg-primary/10 text-primary dark:bg-primary/15">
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
        </header>
    );
};
