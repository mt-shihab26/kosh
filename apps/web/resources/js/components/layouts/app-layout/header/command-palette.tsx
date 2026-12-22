import {
    RiAddLine,
    RiComputerLine,
    RiEyeLine,
    RiEyeOffLine,
    RiLogoutBoxRLine,
    RiMoonLine,
    RiSearchLine,
    RiSunLine,
} from "@remixicon/react";

import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";

import type { RemixiconComponentType } from "@remixicon/react";

import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { useAppearance } from "@/hooks/use-appearance";
import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";
import { pagesLinks, profileLinks } from "@/lib/links";
import { toUrl } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

type TCommand = {
    title: string;
    icon: RemixiconComponentType;
    href?: string;
    action?: () => void;
};

const createCommands: TCommand[] = [
    { title: "New transaction", href: route("transactions.create"), icon: RiAddLine },
    { title: "New budget", href: route("budgets.create"), icon: RiAddLine },
    {
        title: "New recurring transaction",
        href: route("recurring-transactions.create"),
        icon: RiAddLine,
    },
    { title: "New account", href: route("accounts.create"), icon: RiAddLine },
    { title: "New category", href: route("categories.create"), icon: RiAddLine },
    { title: "New tag", href: route("tags.create"), icon: RiAddLine },
];

const trackingLinks = pagesLinks.find((group) => group.label === "Tracking")?.links ?? [];
const reportLinks = pagesLinks.find((group) => group.label === "Reports")?.links ?? [];
const settingsLinks = pagesLinks.find((group) => group.label === "Settings")?.links ?? [];

const goToCommands: TCommand[] = trackingLinks.flatMap((section) =>
    section.links.map((link) => ({ title: link.label, href: link.href, icon: link.icon })),
);

const reportCommands: TCommand[] = reportLinks.flatMap((section) =>
    section.links.map((link) => ({ title: `${link.label} report`, href: link.href, icon: link.icon })),
);

const settingsCommands: TCommand[] = settingsLinks.flatMap((section) =>
    section.links.map((link) => ({ title: link.label, href: link.href, icon: link.icon })),
);

const externalLinks = profileLinks.find((section) => section.label === "External")?.links ?? [];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export const CommandPalette = () => {
    const isMobile = useIsMobile();
    const [isOpen, setIsOpen] = useState(false);
    const { updateAppearance } = useAppearance();
    const { isHidden, setHidden } = useHiddenAmounts();

    const optionCommands: TCommand[] = [
        { title: "Light theme", icon: RiSunLine, action: () => updateAppearance("light") },
        { title: "Dark theme", icon: RiMoonLine, action: () => updateAppearance("dark") },
        { title: "System theme", icon: RiComputerLine, action: () => updateAppearance("system") },
        {
            title: isHidden ? "Show amounts" : "Hide amounts",
            icon: isHidden ? RiEyeLine : RiEyeOffLine,
            action: () => setHidden(!isHidden),
        },
        ...externalLinks.map((link) => ({
            title: link.label,
            icon: link.icon,
            action: () => window.open(toUrl(link.href), "_blank", "noopener,noreferrer"),
        })),
        {
            title: "Log out",
            icon: RiLogoutBoxRLine,
            action: () => {
                router.flushAll();
                router.post(route("logout"));
            },
        },
    ];

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setIsOpen((open) => !open);
            }
        };

        document.addEventListener("keydown", onKeyDown);

        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    const run = (command: TCommand): void => {
        setIsOpen(false);

        if (command.action) {
            command.action();
        } else if (command.href) {
            router.visit(command.href);
        }
    };

    const renderGroup = (heading: string, commands: TCommand[]) => (
        <CommandGroup heading={heading}>
            {commands.map((command) => (
                <CommandItem
                    key={command.title}
                    value={`${heading} ${command.title}`}
                    className="cursor-pointer"
                    onSelect={() => run(command)}
                >
                    <command.icon />
                    {command.title}
                </CommandItem>
            ))}
        </CommandGroup>
    );

    const palette = (
        <Command className="min-h-0">
            <CommandInput placeholder="Type a command…" className="text-base sm:text-sm" />
            <CommandList className="max-h-none min-h-0 flex-1 sm:max-h-72">
                <CommandEmpty>No results found.</CommandEmpty>
                {renderGroup("Create", createCommands)}
                <CommandSeparator />
                {renderGroup("Go to", goToCommands)}
                <CommandSeparator />
                {renderGroup("Reports", reportCommands)}
                <CommandSeparator />
                {renderGroup("Settings", settingsCommands)}
                <CommandSeparator />
                {renderGroup("Options", optionCommands)}
            </CommandList>
        </Command>
    );

    return (
        <>
            <Button
                variant="ghost"
                className="size-9 cursor-pointer gap-2 px-0 sm:h-10 sm:w-auto sm:px-4"
                aria-label="Open command palette"
                onClick={() => setIsOpen(true)}
            >
                <RiSearchLine className="size-4" />
                <KbdGroup className="hidden lg:inline-flex">
                    <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                    <Kbd>K</Kbd>
                </KbdGroup>
            </Button>

            {isMobile ? (
                <ResponsivePopup
                    open={isOpen}
                    onOpenChange={setIsOpen}
                    title="Search"
                    className="px-0 pt-2"
                >
                    {palette}
                </ResponsivePopup>
            ) : (
                <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
                    {palette}
                </CommandDialog>
            )}
        </>
    );
};
