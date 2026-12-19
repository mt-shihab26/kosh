import { router } from "@inertiajs/react";

import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { ClearFilter } from "@/components/filters/clear-filter";
import { TabsInput } from "@/components/forms/tabs-input";

type TInterval = "monthly" | "daily";

type TFilters = {
    interval: TInterval;
    from: string;
    to: string;
};

const intervalOptions: { value: TInterval; label: string }[] = [
    { value: "monthly", label: "Monthly" },
    { value: "daily", label: "Daily" },
];

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("reports.net-worth.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["netWorth", "filters", "defaults"],
    });
};

export const Filters = ({ filters, defaults }: { filters: TFilters; defaults: TFilters }) => {
    return (
        <div className="flex flex-col gap-3 border p-4 md:flex-row md:flex-wrap md:items-center">
            <TabsInput<TInterval>
                label="Interval"
                hideLabel
                listClassName="w-full md:w-fit"
                options={intervalOptions}
                value={filters.interval}
                onChange={(interval) => applyFilters({ ...filters, interval }, defaults)}
            />
            <DateRangeFilter
                value={{ from: filters.from, to: filters.to }}
                isActive={filters.from !== defaults.from || filters.to !== defaults.to}
                onChange={({ from, to }) => applyFilters({ ...filters, from, to }, defaults)}
            />
            <ClearFilter
                filters={filters}
                defaults={defaults}
                onClear={() => applyFilters(defaults, defaults)}
            />
        </div>
    );
};
