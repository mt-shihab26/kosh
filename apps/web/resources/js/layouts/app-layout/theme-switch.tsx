import type { RemixiconComponentType } from "@remixicon/react";
import type { TAppearance } from "@/hooks/use-appearance";

import { useAppearance } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";

import { RiComputerLine, RiMoonLine, RiSunLine } from "@remixicon/react";

const options: { value: TAppearance; icon: RemixiconComponentType; label: string }[] = [
    { value: "light", icon: RiSunLine, label: "Light" },
    { value: "dark", icon: RiMoonLine, label: "Dark" },
    { value: "system", icon: RiComputerLine, label: "System" },
];

export const ThemeSwitch = ({ showLabels = false }: { showLabels?: boolean }) => {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <div className={cn("flex justify-center", !showLabels && "px-2 py-1")}>
            <div
                role="radiogroup"
                aria-label="Theme"
                className={cn("flex gap-0.5 bg-muted p-0.5", showLabels && "w-full")}
            >
                {options.map(({ value, icon: Icon, label }) => (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={appearance === value}
                        aria-label={showLabels ? undefined : label}
                        title={showLabels ? undefined : label}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            "flex cursor-pointer items-center justify-center text-foreground transition-colors",
                            showLabels ? "h-10 flex-1 gap-2 text-sm" : "size-7",
                            appearance === value
                                ? "bg-background text-primary shadow-xs"
                                : "hover:bg-background/60",
                        )}
                    >
                        <Icon className="size-4" />
                        {showLabels && label}
                    </button>
                ))}
            </div>
        </div>
    );
};
