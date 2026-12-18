import type { RemixiconComponentType } from "@remixicon/react";
import type { TAppearance } from "@/hooks/use-appearance";

import { useAppearance } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";

import { RiComputerLine, RiContrast2Line, RiMoonLine, RiSunLine } from "@remixicon/react";

const options: { value: TAppearance; icon: RemixiconComponentType; label: string }[] = [
    { value: "light", icon: RiSunLine, label: "Light" },
    { value: "dark", icon: RiMoonLine, label: "Dark" },
    { value: "system", icon: RiComputerLine, label: "System" },
];

/**
 * A compact light, dark and system switch for the profile menu, in step with Settings → Appearance.
 */
export const ThemeSwitch = () => {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <div className="flex items-center justify-between gap-2 px-2 py-1 text-sm">
            <span className="flex items-center">
                <RiContrast2Line className="mr-2 size-4" />
                Theme
            </span>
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
                                ? "bg-background shadow-xs"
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
