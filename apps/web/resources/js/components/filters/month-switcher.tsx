import { cn } from "@/lib/utils";
import { formatDateInput, formatMonthName } from "@/lib/formats";

import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

type TRange = { from: string; to: string };

const monthRange = (year: number, month: number): TRange => {
    const today = new Date();
    const lastDay = new Date(year, month + 1, 0);

    return {
        from: formatDateInput(new Date(year, month, 1)),
        to: formatDateInput(lastDay > today ? today : lastDay),
    };
};

const monthOf = (range: TRange): Date | null => {
    if (!range.from || !range.to) {
        return null;
    }

    const [year, month, day] = range.from.split("-").map(Number);

    if (day !== 1) {
        return null;
    }

    const whole = monthRange(year, month - 1);
    const lastDay = formatDateInput(new Date(year, month, 0));

    return range.to === whole.to || range.to === lastDay ? new Date(year, month - 1, 1) : null;
};

export const MonthSwitcher = ({
    value,
    emptyLabel = "All time",
    className,
    onChange,
    onClear,
}: {
    value: TRange;
    emptyLabel?: string;
    className?: string;
    onChange: (value: TRange) => void;
    onClear?: () => void;
}) => {
    const now = new Date();
    const month = monthOf(value);
    const anchor = month ?? new Date(now.getFullYear(), now.getMonth(), 1);
    const isCurrentMonth =
        month !== null &&
        month.getFullYear() === now.getFullYear() &&
        month.getMonth() === now.getMonth();

    const label = month
        ? formatMonthName(month)
        : !value.from && !value.to
          ? emptyLabel
          : "Custom";

    const move = (offset: number): void => {
        onChange(monthRange(anchor.getFullYear(), anchor.getMonth() + (month ? offset : 0)));
    };

    return (
        <div className={cn("flex h-10 shrink-0 items-center border", className)}>
            <Button
                variant="ghost"
                className="h-full w-10 cursor-pointer rounded-none px-0"
                aria-label="Previous month"
                onClick={() => move(-1)}
            >
                <RiArrowLeftSLine className="size-4" />
            </Button>
            <span className="min-w-32 flex-1 px-2 text-center text-sm font-medium whitespace-nowrap">
                {label}
            </span>
            <Button
                variant="ghost"
                className="h-full w-10 cursor-pointer rounded-none px-0"
                aria-label="Next month"
                disabled={isCurrentMonth}
                onClick={() => move(1)}
            >
                <RiArrowRightSLine className="size-4" />
            </Button>
            {onClear && (value.from || value.to) && (
                <Button
                    variant="ghost"
                    className="h-full w-10 cursor-pointer rounded-none border-l px-0"
                    aria-label="Show all time"
                    onClick={onClear}
                >
                    <RiCloseLine className="size-4" />
                </Button>
            )}
        </div>
    );
};
