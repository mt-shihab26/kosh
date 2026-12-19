import type { RemixiconComponentType } from "@remixicon/react";
import type { TUser } from "@/types/models";

import { useState } from "react";
import { router } from "@inertiajs/react";
import { useInitials } from "@/hooks/use-initials";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    externalLinks,
    fileLinks,
    planningLinks,
    reportLinks,
    settingsLinks,
} from "@/lib/links";
import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiArrowRightSLine, RiExternalLinkLine, RiLogoutBoxRLine } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { ThemeSwitch } from "./theme-switch";
import { UserMenuContent } from "./user-menu-content";

const SheetSection = ({
    title,
    items,
    onNavigate,
}: {
    title: string;
    items: { title: string; href: string; icon: RemixiconComponentType }[];
    onNavigate: () => void;
}) => (
    <section className="flex flex-col gap-1.5">
        <h3 className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {title}
        </h3>
        <div className="flex flex-col divide-y bg-muted/50">
            {items.map((item) => (
                <Link
                    key={item.title}
                    href={item.href}
                    prefetch
                    onClick={onNavigate}
                    className="flex h-12 cursor-pointer items-center gap-3 px-3 text-sm transition-colors active:bg-muted"
                >
                    <item.icon className="size-5 shrink-0 text-muted-foreground" />
                    <span className="flex-1">{item.title}</span>
                    <RiArrowRightSLine className="size-5 text-muted-foreground" />
                </Link>
            ))}
        </div>
    </section>
);

export const UserMenu = ({ user }: { user: TUser }) => {
    const isMobile = useIsMobile();
    const getInitials = useInitials();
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

                <SheetSection title="Planning" items={planningLinks} onNavigate={close} />
                <SheetSection title="Reports" items={reportLinks} onNavigate={close} />
                <SheetSection title="Files" items={fileLinks} onNavigate={close} />
                <SheetSection title="Settings" items={settingsLinks} onNavigate={close} />

                <section className="flex flex-col gap-1.5">
                    <h3 className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        Theme
                    </h3>
                    <ThemeSwitch showLabels />
                </section>

                <div className="flex flex-col divide-y bg-muted/50">
                    {externalLinks.map((item) => (
                        <a
                            key={item.title}
                            href={toUrl(item.href)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-12 cursor-pointer items-center gap-3 px-3 text-sm transition-colors active:bg-muted"
                        >
                            <item.icon className="size-5 shrink-0 text-muted-foreground" />
                            <span className="flex-1">{item.title}</span>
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
