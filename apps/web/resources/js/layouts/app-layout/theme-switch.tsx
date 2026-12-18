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

export const ThemeSwitch = () => {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <div className="flex justify-center px-2 py-1">
            <div role="radiogroup" aria-label="Theme" className="flex gap-0.5 bg-muted p-0.5">
                {options.map(({ value, icon: Icon, label }) => (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={appearance === value}
                        aria-label={label}
                        title={label}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            "flex size-7 cursor-pointer items-center justify-center text-foreground transition-colors",
                            appearance === value
                                ? "bg-background text-primary shadow-xs"
                                : "hover:bg-background/60",
                        )}
                    >
                        <Icon className="size-4" />
                    </button>
                ))}
            </div>
        </div>
    );
};
