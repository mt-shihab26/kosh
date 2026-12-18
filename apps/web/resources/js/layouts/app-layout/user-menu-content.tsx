import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import type { TUser } from "@/types/models";

import { router } from "@inertiajs/react";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { externalLinks } from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiLogoutBoxRLine, RiSettings3Line } from "@remixicon/react";

import { ThemeSwitch } from "./theme-switch";
import { UserInfo } from "./user-info";

export const UserMenuContent = ({ user }: { user: TUser }) => {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuGroup>
                <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <UserInfo user={user} showEmail={true} />
                    </div>
                </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem
                    render={
                        <Link
                            className="block w-full cursor-pointer"
                            href={route("settings.profile.edit")}
                            prefetch
                            onClick={cleanup}
                        />
                    }
                >
                    <RiSettings3Line className="mr-2 size-4" />
                    Settings
                </DropdownMenuItem>
                {externalLinks.map((item) => (
                    <DropdownMenuItem
                        key={item.title}
                        render={
                            <a
                                className="block w-full cursor-pointer"
                                href={toUrl(item.href)}
                                target="_blank"
                                rel="noopener noreferrer"
                            />
                        }
                    >
                        <item.icon className="mr-2 size-4" />
                        {item.title}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <ThemeSwitch />
            <DropdownMenuSeparator />
            <DropdownMenuItem
                render={
                    <Link
                        className="block w-full cursor-pointer"
                        href={route("logout")}
                        method="post"
                        as="button"
                        onClick={handleLogout}
                        data-test="logout-button"
                    />
                }
            >
                <RiLogoutBoxRLine className="mr-2 size-4" />
                Log out
            </DropdownMenuItem>
        </>
    );
};
