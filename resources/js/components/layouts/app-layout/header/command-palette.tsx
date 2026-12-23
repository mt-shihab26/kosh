import {
    RiAddLine,
    RiArrowDownLine,
    RiArrowUpLine,
    RiComputerLine,
    RiCornerDownLeftLine,
    RiEyeLine,
    RiEyeOffLine,
    RiInstallLine,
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
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { pagesLinks, profileLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { useIsMobile } from "@/hooks/use-mobile";

import { Fragment } from "react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

type TCommand = {
    title: string;
    icon: RemixiconComponentType;
    href?: string;
    action?: () => void;
};

type TCommandSection = {
    heading?: string;
    commands: TCommand[];
};

type TCommandGroup = {
    heading: string;
    sections: TCommandSection[];
};

const createGroup: TCommandGroup = {
    heading: "Create",
    sections: [
        {
            commands: [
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
            ],
        },
    ],
};

const pageGroups: TCommandGroup[] = pagesLinks.map((group) => ({
    heading: group.label,
    sections: group.links.map((section) => ({
        heading: section.label,
        commands: section.links.map((link) => ({
            title: link.label,
            href: link.href,
            icon: link.icon,
        })),
    })),
}));

const externalLinks = profileLinks.find((section) => section.label === "External")?.links ?? [];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

const commandValue = (group: TCommandGroup, section: TCommandSection, command: TCommand): string =>
    [group.heading, section.heading, command.title].filter(Boolean).join(" ");

const filterGroups = (groups: TCommandGroup[], search: string): TCommandGroup[] => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);

    return groups
        .map((group) => ({
            ...group,
            sections: group.sections
                .map((section) => ({
                    ...section,
                    commands: section.commands.filter((command) => {
                        const value = commandValue(group, section, command).toLowerCase();

                        return terms.every((term) => value.includes(term));
                    }),
                }))
                .filter((section) => section.commands.length > 0),
        }))
        .filter((group) => group.sections.length > 0);
};

export const CommandPalette = () => {
    const isMobile = useIsMobile();
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const { updateAppearance } = useAppearance();
    const { isHidden, setHidden } = useHiddenAmounts();
    const { canInstall, install } = useInstallPrompt();

    const optionsGroup: TCommandGroup = {
        heading: "Options",
        sections: [
            {
                commands: [
                    {
                        title: "Light theme",
                        icon: RiSunLine,
                        action: () => updateAppearance("light"),
                    },
                    {
                        title: "Dark theme",
                        icon: RiMoonLine,
                        action: () => updateAppearance("dark"),
                    },
                    {
                        title: "System theme",
                        icon: RiComputerLine,
                        action: () => updateAppearance("system"),
                    },
                    {
                        title: isHidden ? "Show amounts" : "Hide amounts",
                        icon: isHidden ? RiEyeLine : RiEyeOffLine,
                        action: () => setHidden(!isHidden),
                    },
                    ...(canInstall
                        ? [{ title: "Install app", icon: RiInstallLine, action: install }]
                        : []),
                    ...externalLinks.map((link) => ({
                        title: link.label,
                        icon: link.icon,
                        action: () =>
                            window.open(toUrl(link.href), "_blank", "noopener,noreferrer"),
                    })),
                    {
                        title: "Log out",
                        icon: RiLogoutBoxRLine,
                        action: () => {
                            router.flushAll();
                            router.post(route("logout"));
                        },
                    },
                ],
            },
        ],
    };

    const groups = filterGroups([createGroup, ...pageGroups, optionsGroup], search);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setIsOpen((open) => !open);
                setSearch("");
            }
        };

        document.addEventListener("keydown", onKeyDown);

        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    const onOpenChange = (open: boolean): void => {
        setIsOpen(open);

        if (!open) {
            setSearch("");
        }
    };

    const run = (command: TCommand): void => {
        onOpenChange(false);

        if (command.action) {
            command.action();
        } else if (command.href) {
            router.visit(command.href);
        }
    };

    const palette = (
        <Command shouldFilter={false} className="min-h-0">
            <CommandInput
                value={search}
                onValueChange={setSearch}
                placeholder="Search pages and actions…"
                className="text-base sm:text-sm"
            />
            <CommandList className="max-h-none min-h-0 flex-1 sm:max-h-96">
                <CommandEmpty>No results found.</CommandEmpty>
                {groups.map((group, groupIndex) => (
                    <Fragment key={group.heading}>
                        {groupIndex > 0 && <CommandSeparator />}
                        <CommandGroup heading={group.heading}>
                            {group.sections.map((section) => (
                                <div key={section.heading ?? group.heading} className="pb-1">
                                    {section.heading && (
                                        <p className="px-3 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                                            {section.heading}
                                        </p>
                                    )}
                                    {section.commands.map((command) => {
                                        const isActive =
                                            command.href !== undefined &&
                                            isCurrentOrParentUrl(command.href);

                                        return (
                                            <CommandItem
                                                key={command.title}
                                                value={commandValue(group, section, command)}
                                                data-checked={isActive}
                                                aria-current={isActive ? "page" : undefined}
                                                className={cn(
                                                    "cursor-pointer",
                                                    section.heading && "pl-6",
                                                    isActive && "font-medium text-primary",
                                                )}
                                                onSelect={() => run(command)}
                                            >
                                                <command.icon
                                                    className={cn(
                                                        "size-4",
                                                        isActive
                                                            ? "text-primary"
                                                            : "text-muted-foreground",
                                                    )}
                                                />
                                                {command.title}
                                            </CommandItem>
                                        );
                                    })}
                                </div>
                            ))}
                        </CommandGroup>
                    </Fragment>
                ))}
            </CommandList>
            <div className="hidden items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground sm:flex">
                <span className="flex items-center gap-1.5">
                    <KbdGroup>
                        <Kbd>
                            <RiArrowUpLine />
                        </Kbd>
                        <Kbd>
                            <RiArrowDownLine />
                        </Kbd>
                    </KbdGroup>
                    Navigate
                </span>
                <span className="flex items-center gap-1.5">
                    <Kbd>
                        <RiCornerDownLeftLine />
                    </Kbd>
                    Open
                </span>
                <span className="flex items-center gap-1.5">
                    <Kbd>Esc</Kbd>
                    Close
                </span>
            </div>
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
                    onOpenChange={onOpenChange}
                    title="Search"
                    className="px-0 pt-2"
                >
                    {palette}
                </ResponsivePopup>
            ) : (
                <CommandDialog
                    open={isOpen}
                    onOpenChange={onOpenChange}
                    className="top-1/2 -translate-y-1/2"
                >
                    {palette}
                </CommandDialog>
            )}
        </>
    );
};
