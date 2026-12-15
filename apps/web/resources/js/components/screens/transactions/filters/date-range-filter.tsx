import type { DateRange } from "react-day-picker";

import { useState } from "react";

import { RiArrowDownSLine, RiCalendarLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { formatDateInput, formatDateRange } from "@/lib/formats";
import { borderedInputClassName } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
        { label: "Maximum", range: { from: "", to: "" } },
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
    onChange,
}: {
    value: TRange;
    onChange: (value: TRange) => void;
}) => {
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState(value);

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setPending(value);
        }
    };

    const selectDays = (range: DateRange | undefined): void => {
        setPending({
            from: range?.from ? formatDateInput(range.from) : "",
            to: range?.to
                ? formatDateInput(range.to)
                : range?.from
                  ? formatDateInput(range.from)
                  : "",
        });
    };

    const selectPreset = (range: TRange): void => {
        onChange(range);
        setOpen(false);
    };

    const update = (): void => {
        onChange(pending);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={changeOpen}>
            <PopoverTrigger
                aria-label="Date range"
                className={cn(
                    "cursor-pointer",
                    "flex h-10 shrink-0 items-center gap-2 border text-sm whitespace-nowrap",
                    borderedInputClassName,
                )}
            >
                <RiCalendarLine className="size-4 text-muted-foreground" />
                {labelFor(value)}
                <RiArrowDownSLine className="ml-auto size-4 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <div className="flex flex-col sm:flex-row">
                    <div className="relative border-b sm:w-44 sm:border-r sm:border-b-0">
                        <div className="flex max-h-48 flex-col gap-0.5 overflow-y-auto p-2 sm:absolute sm:inset-0 sm:max-h-none">
                            {presets().map((preset) => {
                                const isActive =
                                    preset.range.from === pending.from &&
                                    preset.range.to === pending.to;

                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        className={cn(
                                            "cursor-pointer",
                                            "px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted",
                                            isActive && "bg-muted font-medium",
                                        )}
                                        onClick={() => selectPreset(preset.range)}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <Calendar
                            mode="range"
                            numberOfMonths={2}
                            defaultMonth={
                                parseDate(pending.from) ??
                                new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
                            }
                            selected={{ from: parseDate(pending.from), to: parseDate(pending.to) }}
                            onSelect={selectDays}
                            disabled={{ after: new Date() }}
                        />
                        <div className="flex items-center justify-between gap-4 border-t p-3">
                            <span className="text-sm text-muted-foreground">
                                {labelFor(pending)}
                            </span>
                            <div className="flex items-center gap-2">
                                <Button
                                    className="cursor-pointer"
                                    variant="ghost"
                                    onClick={() => setOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button className="cursor-pointer" onClick={update}>
                                    Update
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
};
