import type { ReactNode } from "react";

import { useEffect, useRef } from "react";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { settingsLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";

export const SettingsTabs = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const navRef = useRef<HTMLElement>(null);

    useEffect(() => {
        navRef.current
            ?.querySelector('[aria-current="page"]')
            ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, []);

    return (
        <nav
            ref={navRef}
            className="mx-auto flex w-full max-w-160 scrollbar-none gap-1 overflow-x-auto bg-muted p-1"
            aria-label="Settings"
        >
            {settingsLinks.map((item) => {
                const isActive = isCurrentOrParentUrl(item.href);

                return (
                    <Link
                        key={toUrl(item.href)}
                        href={item.href}
                        prefetch
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                            "flex min-w-0 flex-auto cursor-pointer items-center justify-center gap-2 px-1.5 py-1.5 text-xs max-[389px]:shrink-0 max-[389px]:px-2.5 tracking-tight whitespace-nowrap transition-colors max-[359px]:text-[11px] min-[400px]:text-sm min-[400px]:tracking-normal",
                            isActive
                                ? "bg-background font-medium text-primary shadow-xs"
                                : "text-muted-foreground hover:bg-background/60",
                        )}
                    >
                        <item.icon className="hidden size-4 shrink-0 sm:block" />
                        <span className="truncate">{item.title}</span>
                    </Link>
                );
            })}
        </nav>
    );
};

export const SettingsLayout = ({ children }: { children: ReactNode }) => {
    return (
        <>
            <SettingsTabs />

            <section className="space-y-12">{children}</section>
        </>
    );
};
