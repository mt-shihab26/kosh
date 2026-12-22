import type { TColor, TIcon } from "@/types/enums";

import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";
import { ICONS } from "@/lib/icons";

/**
 * An account's or category's logo, else its icon, else the fallback icon, on its color.
 */
export const EntityAvatar = ({
    color,
    icon,
    logo,
    fallback,
    className,
}: {
    color: TColor | null;
    icon: TIcon | null;
    logo?: string | null;
    fallback: TIcon;
    className?: string;
}) => {
    const Icon = ICONS[icon ?? fallback].icon;

    return (
        <div
            className={cn(
                "flex size-10 shrink-0 items-center justify-center overflow-hidden",
                color ? COLORS[color].tint : "bg-muted text-muted-foreground",
                className,
            )}
        >
            {logo ? (
                <img src={logo} alt="" className="size-full object-cover" />
            ) : (
                <Icon className="size-1/2" />
            )}
        </div>
    );
};
