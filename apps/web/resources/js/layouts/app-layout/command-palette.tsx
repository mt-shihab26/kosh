import type { RemixiconComponentType } from "@remixicon/react";

import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { mainLinks, moreLinks, reportLinks, settingsLinks } from "@/lib/links";
import { useIsMobile } from "@/hooks/use-mobile";

import { RiAddLine, RiSearchLine } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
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

type TCommand = {
    title: string;
    href: string;
    icon: RemixiconComponentType;
};

const createCommands: TCommand[] = [
    { title: "New transaction", href: route("transactions.create"), icon: RiAddLine },
    { title: "New account", href: route("accounts.create"), icon: RiAddLine },
    { title: "New category", href: route("categories.create"), icon: RiAddLine },
];

const goToCommands: TCommand[] = [
    ...mainLinks,
    ...moreLinks,
    ...reportLinks.map((link) => ({ ...link, title: `${link.title} report` })),
];

const settingsCommands: TCommand[] = settingsLinks;

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export const CommandPalette = () => {
    const isMobile = useIsMobile();
    const [isOpen, setIsOpen] = useState(false);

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
        router.visit(command.href);
    };

    const renderGroup = (heading: string, commands: TCommand[]) => (
        <CommandGroup heading={heading}>
            {commands.map((command) => (
                <CommandItem
                    key={command.href}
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
                {renderGroup("Settings", settingsCommands)}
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
