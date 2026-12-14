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
            className={cn(
                "inline-flex gap-1 bg-neutral-100 p-1 dark:bg-neutral-800",
                className,
            )}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    className={cn(
                        "flex items-center px-3.5 py-1.5 transition-colors",
                        appearance === value
                            ? "bg-white shadow-xs dark:bg-neutral-700 dark:text-neutral-100"
                            : "text-neutral-500 hover:bg-neutral-200/60 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-700/60",
                    )}
                >
                    <Icon className="-ml-1 size-4.5" />
                    <span className="ml-1.5 text-sm">{label}</span>
                </button>
            ))}
        </div>
    );
};
