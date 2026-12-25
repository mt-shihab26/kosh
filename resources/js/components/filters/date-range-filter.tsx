import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { formatDateInput, formatDateRange } from "@/lib/formats";
import { activeFilterClassName, borderedInputClassName } from "@/components/forms/form-field";

import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Calendar } from "@/components/ui/calendar";
import { RiArrowDownSLine, RiCalendarLine } from "@remixicon/react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type TRange = { from: string; to: string };

const parseDate = (value: string): Date | undefined => {
    if (!value) {
        return undefined;
    }

    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day);
};

const daysAgo = (today: Date, days: number): Date => {
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() - days);
};

const presets = (): { label: string; range: TRange }[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = daysAgo(today, today.getDay());
    const range = (from: Date, to: Date): TRange => ({
        from: formatDateInput(from),
        to: formatDateInput(to),
    });

    return [
        { label: "Today", range: range(today, today) },
        { label: "Yesterday", range: range(daysAgo(today, 1), daysAgo(today, 1)) },
        { label: "Today and yesterday", range: range(daysAgo(today, 1), today) },
        { label: "Last 7 days", range: range(daysAgo(today, 7), daysAgo(today, 1)) },
        { label: "Last 14 days", range: range(daysAgo(today, 14), daysAgo(today, 1)) },
        { label: "Last 28 days", range: range(daysAgo(today, 28), daysAgo(today, 1)) },
        { label: "Last 30 days", range: range(daysAgo(today, 30), daysAgo(today, 1)) },
        { label: "This week", range: range(weekStart, today) },
        { label: "Last week", range: range(daysAgo(weekStart, 7), daysAgo(weekStart, 1)) },
        {
            label: "This month",
            range: range(new Date(today.getFullYear(), today.getMonth(), 1), today),
        },
        {
            label: "Last month",
            range: range(
                new Date(today.getFullYear(), today.getMonth() - 1, 1),
                new Date(today.getFullYear(), today.getMonth(), 0),
            ),
        },
        { label: "This year", range: range(new Date(today.getFullYear(), 0, 1), today) },
        {
            label: "Last year",
            range: range(
                new Date(today.getFullYear() - 1, 0, 1),
                new Date(today.getFullYear() - 1, 11, 31),
            ),
        },
        { label: "All", range: { from: "", to: "" } },
    ];
};

const labelFor = (range: TRange): string => {
    const preset = presets().find(
        (preset) => preset.range.from === range.from && preset.range.to === range.to,
    );

    return preset?.label ?? formatDateRange(range.from, range.to);
};

export const DateRangeFilter = ({
    value,
    isActive = false,
    onChange,
}: {
    value: TRange;
    isActive?: boolean;
    onChange: (value: TRange) => void;
}) => {
    const isMobile = useIsMobile();
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState(value);
    const [rangeStart, setRangeStart] = useState<Date | null>(null);

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setPending(value);
            setRangeStart(null);
        }
    };

    const selectDay = (_range: unknown, day: Date): void => {
        if (!rangeStart) {
            setRangeStart(day);
            setPending({ from: formatDateInput(day), to: formatDateInput(day) });

            return;
        }

        const [from, to] = day < rangeStart ? [day, rangeStart] : [rangeStart, day];

        selectPreset({ from: formatDateInput(from), to: formatDateInput(to) });
    };

    const selectPreset = (range: TRange): void => {
        onChange(range);
        setOpen(false);
    };

    const trigger = (
        <button
            type="button"
            aria-label="Date range"
            className={cn(
                "cursor-pointer",
                "flex h-10 w-full min-w-0 items-center gap-2 border text-sm whitespace-nowrap md:w-auto md:shrink-0",
                borderedInputClassName,
                isActive && activeFilterClassName,
            )}
        >
            <RiCalendarLine
                className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                )}
            />
            <span className="truncate">{labelFor(value)}</span>
            <RiArrowDownSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
        </button>
    );

    const renderPresets = (className: string) =>
        presets().map((preset) => {
            const isActive = preset.range.from === pending.from && preset.range.to === pending.to;

            return (
                <button
                    key={preset.label}
                    type="button"
                    className={cn(
                        "cursor-pointer",
                        "text-left text-sm transition-colors hover:bg-muted",
                        className,
                        isActive && "bg-primary/10 font-medium text-primary hover:bg-primary/15",
                    )}
                    onClick={() => selectPreset(preset.range)}
                >
                    {preset.label}
                </button>
            );
        });

    const renderCalendar = (numberOfMonths: number, fallbackMonth: Date) => (
        <Calendar
            mode="range"
            numberOfMonths={numberOfMonths}
            defaultMonth={parseDate(pending.from) ?? fallbackMonth}
            selected={{ from: parseDate(pending.from), to: parseDate(pending.to) }}
            onSelect={selectDay}
            disabled={{ after: new Date() }}
        />
    );

    if (isMobile) {
        return (
            <ResponsivePopup
                open={open}
                onOpenChange={changeOpen}
                title="Date range"
                trigger={trigger}
                className="overflow-y-auto"
            >
                <div className="grid shrink-0 grid-cols-2 gap-2">
                    {renderPresets("border px-3 py-2.5")}
                </div>
                <div className="flex shrink-0 justify-center border">
                    {renderCalendar(1, new Date())}
                </div>
            </ResponsivePopup>
        );
    }

    return (
        <Popover open={open} onOpenChange={changeOpen}>
            <PopoverTrigger render={trigger} />
            <PopoverContent align="start" className="w-auto p-0">
                <div className="flex flex-row">
                    <div className="relative w-44 border-r">
                        <div className="absolute inset-0 flex flex-col gap-0.5 overflow-y-auto p-2">
                            {renderPresets("px-2 py-1.5")}
                        </div>
                    </div>
                    {renderCalendar(
                        2,
                        new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
};
