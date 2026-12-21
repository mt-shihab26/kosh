import type { ComponentProps } from "react";

import { Link, usePage } from "@inertiajs/react";

import { AppLogoIcon } from "@/components/elements/app-logo-icon";

import { UserMenu } from "./user-menu";
import { Breadcrumbs } from "./breadcrumbs";
import { HeaderStart } from "./header-start";
import { HeaderBalance } from "./header-balance";
import { CommandPalette } from "./command-palette";
import { NotificationBell } from "./notification-bell";
import { DesktopNav } from "./desktop-nav";

export const AppHeader = ({
    breadcrumbs = [],
}: {
    breadcrumbs?: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const page = usePage();
    const { auth, cashBalances, name } = page.props.shared;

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
                        {auth.user && <UserMenu user={auth.user} />}
                    </div>
                </div>
            </div>
            {/* <DesktopNav /> */}
        </header>
    );
};
