import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuList,
} from "@/components/ui/navigation-menu";

import type { ComponentProps } from "react";

import { usePage } from "@inertiajs/react";
import { navigationMenuTriggerStyle } from "@/components/ui/navigation-menu";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { useInitials } from "@/hooks/use-initials";
import { externalLinks, mainLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiMenuLine } from "@remixicon/react";
import { AppLogoIcon } from "@/components/elements/app-logo-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { NavIcon } from "./nav-icon";
import { UserMenuContent } from "./user-menu-content";
import { Breadcrumbs } from "./breadcrumbs";
import { HeaderBalance } from "./header-balance";
import { CommandPalette } from "./command-palette";

const activeItemStyles = "text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100";

export const AppHeader = ({
    breadcrumbs = [],
}: {
    breadcrumbs?: ComponentProps<typeof Breadcrumbs>["breadcrumbs"];
}) => {
    const page = usePage();
    const { name, auth, cashBalances } = page.props.shared;
    const getInitials = useInitials();
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <header className="sticky top-0 z-50 bg-background">
            <div className="border-b border-sidebar-border/80">
                <div className="mx-auto flex h-16 items-center px-4 md:max-w-7xl">
                    {/* Mobile Menu */}
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger
                                className="cursor-pointer"
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="mr-2 h-8.5 w-8.5 cursor-pointer"
                                    />
                                }
                            >
                                <NavIcon icon={RiMenuLine} />
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="flex h-full w-64 flex-col items-stretch justify-between bg-sidebar"
                            >
                                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                                <SheetHeader className="flex justify-start text-left">
                                    <AppLogoIcon className="h-6 w-6 fill-current text-black dark:text-white" />
                                </SheetHeader>
                                <div className="flex h-full flex-1 flex-col space-y-4 p-4">
                                    <div className="flex h-full flex-col justify-between text-sm">
                                        <div className="flex flex-col space-y-4">
                                            {mainLinks.map((item) => (
                                                <Link
                                                    key={item.title}
                                                    href={item.href}
                                                    className="flex items-center gap-2 font-medium"
                                                >
                                                    {item.icon && <NavIcon icon={item.icon} />}
                                                    <span>{item.title}</span>
                                                </Link>
                                            ))}
                                        </div>

                                        <div className="flex flex-col space-y-4">
                                            {externalLinks.map((item) => (
                                                <a
                                                    key={item.title}
                                                    href={toUrl(item.href)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 font-medium"
                                                >
                                                    {item.icon && <NavIcon icon={item.icon} />}
                                                    <span>{item.title}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>

                    <div className="flex w-36 flex-col gap-1">
                        <Link
                            href={route("dashboard.index")}
                            prefetch
                            className="flex items-center gap-2"
                        >
                            <div className="flex aspect-square size-7 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground">
                                <AppLogoIcon className="size-4 fill-current text-white dark:text-black" />
                            </div>
                            <span className="truncate text-sm leading-tight font-semibold">{name}</span>
                        </Link>
                        <HeaderBalance balances={cashBalances} />
                    </div>

                    {/* Desktop Navigation */}
                    <div className="ml-6 hidden h-full items-center gap-6 lg:flex">
                        <NavigationMenu className="flex h-full items-stretch">
                            <NavigationMenuList className="flex h-full items-stretch gap-2">
                                {mainLinks.map((item, index) => (
                                    <NavigationMenuItem
                                        key={index}
                                        className="relative flex h-full items-center"
                                    >
                                        <Link
                                            href={item.href}
                                            className={cn(
                                                navigationMenuTriggerStyle(),
                                                isCurrentOrParentUrl(item.href) && activeItemStyles,
                                                "h-9 cursor-pointer px-3",
                                            )}
                                        >
                                            {item.icon && (
                                                <NavIcon icon={item.icon} className="mr-2" />
                                            )}
                                            {item.title}
                                        </Link>
                                        {isCurrentOrParentUrl(item.href) && (
                                            <div className="absolute bottom-0 left-0 h-0.5 w-full translate-y-px bg-black dark:bg-white"></div>
                                        )}
                                    </NavigationMenuItem>
                                ))}
                            </NavigationMenuList>
                        </NavigationMenu>
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                        <CommandPalette />
                        <div className="relative flex items-center gap-1">
                            <div className="hidden gap-1 lg:flex">
                                {externalLinks.map((item) => (
                                    <Tooltip key={item.title}>
                                        <TooltipTrigger>
                                            <a
                                                href={toUrl(item.href)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group inline-flex h-9 w-9 items-center justify-center bg-transparent p-0 text-sm font-medium text-accent-foreground ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                                            >
                                                <span className="sr-only">{item.title}</span>
                                                {item.icon && (
                                                    <NavIcon
                                                        icon={item.icon}
                                                        className="opacity-80 group-hover:opacity-100"
                                                    />
                                                )}
                                            </a>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{item.title}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        className="size-10 cursor-pointer p-1"
                                    />
                                }
                            >
                                <Avatar className="size-8 overflow-hidden rounded-none after:rounded-none">
                                    <AvatarImage
                                        className="rounded-none"
                                        src={auth.user?.avatar}
                                        alt={auth.user?.name}
                                    />
                                    <AvatarFallback className="rounded-none bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                                        {getInitials(auth.user?.name ?? "")}
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                {auth.user && <UserMenuContent user={auth.user} />}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b border-sidebar-border/70">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-neutral-500 md:max-w-7xl">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </header>
    );
};
