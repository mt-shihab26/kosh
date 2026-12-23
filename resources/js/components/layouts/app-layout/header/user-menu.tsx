import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { TUser } from "@/types/models";

import { useState } from "react";
import { router } from "@inertiajs/react";
import { useInitials } from "@/hooks/use-initials";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { useIsMobile } from "@/hooks/use-mobile";
import { pagesLinks, profileLinks } from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import {
    RiArrowRightSLine,
    RiExternalLinkLine,
    RiInstallLine,
    RiLogoutBoxRLine,
} from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { LinkSection } from "@/components/elements/link-section";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { ThemeSwitch } from "./theme-switch";
import { UserMenuContent } from "./user-menu-content";

const settingsLinks = pagesLinks.find((group) => group.label === "Settings")?.links ?? [];

export const UserMenu = ({ user }: { user: TUser }) => {
    const externalLinks = profileLinks.find((section) => section.label === "External")?.links ?? [];
    const personalLinks =
        settingsLinks.find((section) => section.label === "Personal")?.links ?? [];
    const isMobile = useIsMobile();
    const getInitials = useInitials();
    const { canInstall, install } = useInstallPrompt();
    const [isOpen, setIsOpen] = useState(false);

    const avatar = (size: string) => (
        <Avatar className={`${size} overflow-hidden rounded-none after:rounded-none`}>
            <AvatarImage className="rounded-none" src={user.avatar} alt={user.name} />
            <AvatarFallback className="rounded-none bg-primary/10 text-primary dark:bg-primary/15">
                {getInitials(user.name)}
            </AvatarFallback>
        </Avatar>
    );

    const trigger = (
        <Button
            variant="ghost"
            aria-label="Open profile menu"
            className="size-9 cursor-pointer p-1 sm:size-10"
        />
    );

    if (!isMobile) {
        return (
            <DropdownMenu>
                <DropdownMenuTrigger render={trigger}>{avatar("size-8")}</DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                    <UserMenuContent user={user} />
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }

    const close = (): void => setIsOpen(false);

    return (
        <>
            <Button
                variant="ghost"
                aria-label="Open profile menu"
                className="size-9 cursor-pointer p-1"
                onClick={() => setIsOpen(true)}
            >
                {avatar("size-8")}
            </Button>
            <ResponsivePopup
                open={isOpen}
                onOpenChange={setIsOpen}
                title="Account"
                className="max-h-[80dvh] gap-5 overflow-y-auto"
            >
                <Link
                    href={route("settings.profile.edit")}
                    prefetch
                    onClick={close}
                    className="flex cursor-pointer items-center gap-3 bg-muted/50 p-3 transition-colors active:bg-muted"
                >
                    {avatar("size-12")}
                    <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium">{user.name}</span>
                        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                    </span>
                    <RiArrowRightSLine className="size-5 text-muted-foreground" />
                </Link>

                <LinkSection
                    title="Settings"
                    links={personalLinks.map((link) => ({
                        title: link.label,
                        href: link.href,
                        icon: link.icon,
                    }))}
                    onNavigate={close}
                />

                <section className="flex flex-col gap-1.5">
                    <h3 className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        Theme
                    </h3>
                    <ThemeSwitch showLabels />
                </section>

                <div className="flex flex-col divide-y bg-muted/50">
                    {canInstall && (
                        <button
                            type="button"
                            onClick={() => {
                                close();
                                install();
                            }}
                            className="flex h-12 w-full cursor-pointer items-center gap-3 px-3 text-left text-sm transition-colors active:bg-muted"
                        >
                            <RiInstallLine className="size-5 shrink-0 text-muted-foreground" />
                            <span className="flex-1">Install app</span>
                        </button>
                    )}
                    {externalLinks.map((item) => (
                        <a
                            key={item.label}
                            href={toUrl(item.href)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-12 cursor-pointer items-center gap-3 px-3 text-sm transition-colors active:bg-muted"
                        >
                            <item.icon className="size-5 shrink-0 text-muted-foreground" />
                            <span className="flex-1">{item.label}</span>
                            <RiExternalLinkLine className="size-4 text-muted-foreground" />
                        </a>
                    ))}
                    <Link
                        href={route("logout")}
                        method="post"
                        as="button"
                        onClick={() => {
                            close();
                            router.flushAll();
                        }}
                        data-test="logout-button"
                        className="flex h-12 w-full cursor-pointer items-center gap-3 px-3 text-left text-sm text-destructive transition-colors active:bg-muted"
                    >
                        <RiLogoutBoxRLine className="size-5 shrink-0" />
                        Log out
                    </Link>
                </div>
            </ResponsivePopup>
        </>
    );
};
