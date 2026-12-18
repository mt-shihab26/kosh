import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ComponentProps } from "react";

import { usePage } from "@inertiajs/react";
import { useInitials } from "@/hooks/use-initials";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { UserMenuContent } from "./user-menu-content";
import { Breadcrumbs } from "./breadcrumbs";
import { HeaderStart, useIsTabPage } from "./header-start";
import { HeaderBalance } from "./header-balance";
import { CommandPalette } from "./command-palette";
import { NotificationBell } from "./notification-bell";

export const AppHeader = ({
    breadcrumbs = [],
}: {
    breadcrumbs?: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const page = usePage();
    const { auth, cashBalances } = page.props.shared;
    const getInitials = useInitials();
    const isTabPage = useIsTabPage();

    return (
        <header className="sticky top-0 z-50 bg-background">
            <div className="border-b border-sidebar-border/80">
                <div className="mx-auto grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 md:max-w-7xl">
                    <HeaderStart breadcrumbs={breadcrumbs} />

                    <div className={isTabPage ? "flex" : "hidden sm:flex"}>
                        <HeaderBalance balances={cashBalances} />
                    </div>

                    <div className="flex items-center justify-end gap-1">
                        <CommandPalette />
                        <NotificationBell />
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
        </header>
    );
};
