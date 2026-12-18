import type { ReactNode } from "react";

import { useCurrentUrl } from "@/hooks/use-current-url";
import { settingsLinks } from "@/lib/links";
import { cn, toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";

export const SettingsLayout = ({ children }: { children: ReactNode }) => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <>
            <nav className="grid grid-cols-3 gap-1 bg-muted p-1" aria-label="Settings">
                {settingsLinks.map((item) => {
                    const isActive = isCurrentOrParentUrl(item.href);

                    return (
                        <Link
                            key={toUrl(item.href)}
                            href={item.href}
                            prefetch
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "flex min-w-0 cursor-pointer items-center justify-center gap-2 py-1.5 text-sm whitespace-nowrap transition-colors",
                                isActive
                                    ? "bg-background font-medium shadow-xs"
                                    : "text-muted-foreground hover:bg-background/60",
                            )}
                        >
                            <item.icon className="hidden size-4 text-foreground min-[400px]:block" />
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            <section className="space-y-12">{children}</section>
        </>
    );
};
