import type { RemixiconComponentType } from "@remixicon/react";

import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { mainLinks, settingsLinks } from "@/lib/links";

import { RiAddLine, RiSearchLine } from "@remixicon/react";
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
    CommandShortcut,
} from "@/components/ui/command";

type TCommand = {
    title: string;
    href: string;
    icon: RemixiconComponentType;
    keys?: string[];
};

const createCommands: TCommand[] = [
    { title: "New transaction", href: route("transactions.create"), icon: RiAddLine, keys: ["N"] },
    { title: "New account", href: route("accounts.create"), icon: RiAddLine },
    { title: "New category", href: route("categories.create"), icon: RiAddLine },
];

const goToKeys: Record<string, string> = {
    Dashboard: "D",
    Accounts: "A",
    Categories: "C",
    Transactions: "T",
};

const goToCommands: TCommand[] = mainLinks.map((link) => ({
    ...link,
    keys: goToKeys[link.title] ? ["G", goToKeys[link.title]] : undefined,
}));

const settingsCommands: TCommand[] = settingsLinks;

/**
 * Determine if a key press happened while typing in a field, where shortcuts must not fire.
 */
const isTyping = (event: KeyboardEvent): boolean => {
    const target = event.target as HTMLElement | null;

    return (
        target !== null &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    );
};

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export const CommandPalette = () => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        let isAwaitingGoTo = false;
        let goToTimeout: ReturnType<typeof setTimeout> | undefined;

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setIsOpen((open) => !open);

                return;
            }

            if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event)) {
                return;
            }

            const key = event.key.toUpperCase();

            if (isAwaitingGoTo) {
                isAwaitingGoTo = false;
                clearTimeout(goToTimeout);

                const command = goToCommands.find((command) => command.keys?.[1] === key);

                if (command) {
                    event.preventDefault();
                    router.visit(command.href);
                }

                return;
            }

            if (key === "G") {
                isAwaitingGoTo = true;
                goToTimeout = setTimeout(() => (isAwaitingGoTo = false), 1000);

                return;
            }

            if (key === "N") {
                event.preventDefault();
                router.visit(route("transactions.create"));
            }
        };

        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            clearTimeout(goToTimeout);
        };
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
                    {command.keys && (
                        <CommandShortcut>
                            <KbdGroup>
                                {command.keys.map((key) => (
                                    <Kbd key={key}>{key}</Kbd>
                                ))}
                            </KbdGroup>
                        </CommandShortcut>
                    )}
                </CommandItem>
            ))}
        </CommandGroup>
    );

    return (
        <>
            <Button
                variant="ghost"
                className="cursor-pointer gap-2"
                aria-label="Open command palette"
                onClick={() => setIsOpen(true)}
            >
                <RiSearchLine className="size-4" />
                <KbdGroup className="hidden lg:inline-flex">
                    <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                    <Kbd>K</Kbd>
                </KbdGroup>
            </Button>

            <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
                <Command>
                    <CommandInput placeholder="Type a command…" />
                    <CommandList>
                        <CommandEmpty>No results found.</CommandEmpty>
                        {renderGroup("Create", createCommands)}
                        <CommandSeparator />
                        {renderGroup("Go to", goToCommands)}
                        <CommandSeparator />
                        {renderGroup("Settings", settingsCommands)}
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    );
};
