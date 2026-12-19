import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";

import type { RemixiconComponentType } from "@remixicon/react";
import type { TUser } from "@/types/models";

import { router } from "@inertiajs/react";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import {
    externalLinks,
    fileLinks,
    planningLinks,
    reportLinks,
    settingsLinks,
} from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import {
    RiBarChartBoxLine,
    RiCalendarCheckLine,
    RiFolderLine,
    RiLogoutBoxRLine,
    RiSettings3Line,
} from "@remixicon/react";

import { ThemeSwitch } from "./theme-switch";
import { UserInfo } from "./user-info";

type TMenuLink = { title: string; href: string; icon: RemixiconComponentType; group?: string };

const LinkSubmenu = ({
    title,
    icon: Icon,
    items,
    onNavigate,
}: {
    title: string;
    icon: RemixiconComponentType;
    items: TMenuLink[];
    onNavigate: () => void;
}) => {
    const groups = [...new Set(items.map((item) => item.group ?? ""))];

    return (
        <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer gap-2.5">
                <Icon className="mr-2 size-4" />
                {title}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
                {groups.map((group, index) => (
                    <DropdownMenuGroup key={group}>
                        {index > 0 && <DropdownMenuSeparator />}
                        {group && <DropdownMenuLabel>{group}</DropdownMenuLabel>}
                        {items
                            .filter((item) => (item.group ?? "") === group)
                            .map((item) => (
                                <DropdownMenuItem
                                    key={item.title}
                                    render={
                                        <Link
                                            className="block w-full cursor-pointer"
                                            href={item.href}
                                            prefetch
                                            onClick={onNavigate}
                                        />
                                    }
                                >
                                    <item.icon className="mr-2 size-4" />
                                    {item.title}
                                </DropdownMenuItem>
                            ))}
                    </DropdownMenuGroup>
                ))}
            </DropdownMenuSubContent>
        </DropdownMenuSub>
    );
};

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
                <LinkSubmenu
                    title="Planning"
                    icon={RiCalendarCheckLine}
                    items={planningLinks}
                    onNavigate={cleanup}
                />
                <LinkSubmenu
                    title="Reports"
                    icon={RiBarChartBoxLine}
                    items={reportLinks}
                    onNavigate={cleanup}
                />
                <LinkSubmenu
                    title="Files"
                    icon={RiFolderLine}
                    items={fileLinks}
                    onNavigate={cleanup}
                />
                <LinkSubmenu
                    title="Settings"
                    icon={RiSettings3Line}
                    items={settingsLinks}
                    onNavigate={cleanup}
                />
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
