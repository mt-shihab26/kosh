import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import type { TUser } from "@/types/models";

import { router } from "@inertiajs/react";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { profileLinks } from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiInstallLine, RiLogoutBoxRLine } from "@remixicon/react";

import { ThemeSwitch } from "./theme-switch";
import { UserInfo } from "./user-info";

export const UserMenuContent = ({ user }: { user: TUser }) => {
    const cleanup = useMobileNavigation();
    const { canInstall, install } = useInstallPrompt();
    const personalLinks = profileLinks.find((section) => section.label === "Internal")?.links ?? [];
    const externalLinks = profileLinks.find((section) => section.label === "External")?.links ?? [];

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
                {personalLinks.map((item) => (
                    <DropdownMenuItem
                        key={item.label}
                        render={
                            <Link
                                className="block w-full cursor-pointer"
                                href={item.href}
                                prefetch
                                onClick={cleanup}
                            />
                        }
                    >
                        <item.icon className="mr-2 size-4" />
                        {item.label}
                    </DropdownMenuItem>
                ))}
                {canInstall && (
                    <DropdownMenuItem className="cursor-pointer" onClick={install}>
                        <RiInstallLine className="mr-2 size-4" />
                        Install app
                    </DropdownMenuItem>
                )}
                {externalLinks.map((item) => (
                    <DropdownMenuItem
                        key={item.label}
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
                        {item.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <ThemeSwitch />
            <DropdownMenuSeparator />
            <DropdownMenuItem
                nativeButton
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
