import { useCurrentUrl } from "@/hooks/use-current-url";
import { cn, toUrl } from "@/lib/utils";
import { settingsLinks } from "@/lib/settings-navigation";

import { Link } from "@inertiajs/react";

export const SettingsSidebar = () => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <nav aria-label="Settings" className="hidden space-y-6 md:block">
            {settingsLinks.map((group) => (
                <div key={group.title} className="space-y-1">
                    <p className="px-3 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        {group.title}
                    </p>
                    {group.links.map((item) => {
                        const isActive = isCurrentOrParentUrl(item.href);

                        return (
                            <Link
                                key={toUrl(item.href)}
                                href={item.href}
                                prefetch
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "flex cursor-pointer items-center gap-2.5 border-l-2 px-3 py-2 text-sm transition-colors",
                                    isActive
                                        ? "border-primary bg-muted font-medium text-foreground"
                                        : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                )}
                            >
                                <item.icon className="size-4 shrink-0" />
                                {item.title}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
};
