import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";

import type { TUser } from "@/types/models";

import { router } from "@inertiajs/react";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { externalLinks, moreLinks, reportLinks, settingsLinks } from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import {
    RiBarChartBoxLine,
    RiLogoutBoxRLine,
    RiSettings3Line,
    RiToolsLine,
} from "@remixicon/react";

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
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer gap-2.5">
                        <RiToolsLine className="mr-2 size-4" />
                        Tools
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                        {moreLinks.map((item) => (
                            <DropdownMenuItem
                                key={item.title}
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
                                {item.title}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer gap-2.5">
                        <RiBarChartBoxLine className="mr-2 size-4" />
                        Reports
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                        {reportLinks.map((item) => (
                            <DropdownMenuItem
                                key={item.title}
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
                                {item.title}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer gap-2.5">
                        <RiSettings3Line className="mr-2 size-4" />
                        Settings
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                        {settingsLinks.map((item) => (
                            <DropdownMenuItem
                                key={item.title}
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
                                {item.title}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>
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
