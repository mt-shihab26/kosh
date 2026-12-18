import type { RemixiconComponentType } from "@remixicon/react";
import type { HTMLAttributes } from "react";
import type { TAppearance } from "@/hooks/use-appearance";

import { useAppearance } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";

import { RiComputerLine, RiMoonLine, RiSunLine } from "@remixicon/react";

export const AppearanceTabs = ({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) => {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: TAppearance; icon: RemixiconComponentType; label: string }[] = [
        { value: "light", icon: RiSunLine, label: "Light" },
        { value: "dark", icon: RiMoonLine, label: "Dark" },
        { value: "system", icon: RiComputerLine, label: "System" },
    ];

    return (
        <div
            className={cn("inline-flex gap-1 bg-muted p-1", className)}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    className={cn(
                        "cursor-pointer",
                        "flex items-center px-3.5 py-1.5 transition-colors",
                        appearance === value
                            ? "bg-background text-primary shadow-xs"
                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                >
                    <Icon className="-ml-1 size-4.5" />
                    <span className="ml-1.5 text-sm">{label}</span>
                </button>
            ))}
        </div>
    );
};
