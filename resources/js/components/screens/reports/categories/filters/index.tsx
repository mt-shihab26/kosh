import type { TCategoryOption } from "@/types/options";

import { router } from "@inertiajs/react";

import { CategoryFilter } from "@/components/screens/tracking/transactions/filters/category-filter";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { ClearFilter } from "@/components/filters/clear-filter";
import { countActiveFilters, MobileFilters } from "@/components/filters/mobile-filters";
import { TabsInput } from "@/components/forms/tabs-input";
import { TRANSACTION_TYPE_CLASS_NAMES } from "@/components/forms/transaction-type-input";
import { useIsMobile } from "@/hooks/use-mobile";

type TType = "expense" | "income";

type TFilters = {
    type: TType;
    category_id: string;
    from: string;
    to: string;
};

const typeOptions: { value: TType; label: string; className: string }[] = [
    { value: "expense", label: "Spending", className: TRANSACTION_TYPE_CLASS_NAMES.expense },
    { value: "income", label: "Income", className: TRANSACTION_TYPE_CLASS_NAMES.income },
];

export const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("reports.categories.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["totals", "filters", "defaults"],
    });
};

export const Filters = ({
    filters,
    defaults,
    categories,
}: {
    filters: TFilters;
    defaults: TFilters;
    categories: TCategoryOption[];
}) => {
    const isMobile = useIsMobile();

    const dateRange = (
        <DateRangeFilter
            value={{ from: filters.from, to: filters.to }}
            isActive={filters.from !== defaults.from || filters.to !== defaults.to}
            onChange={({ from, to }) => applyFilters({ ...filters, from, to }, defaults)}
        />
    );

    const type = (
        <TabsInput<TType>
            label="Type"
            hideLabel
            listClassName="w-full md:w-fit"
            options={typeOptions}
            value={filters.type}
            onChange={(type) => applyFilters({ ...filters, type, category_id: "" }, defaults)}
        />
    );

    const category = (
        <CategoryFilter
            value={filters.category_id}
            categories={categories}
            onChange={(category_id) => applyFilters({ ...filters, category_id }, defaults)}
        />
    );

    if (isMobile) {
        return (
            <MobileFilters
                search={dateRange}
                activeCount={countActiveFilters(filters, defaults, ["from", "to"])}
                onClear={() => applyFilters(defaults, defaults)}
            >
                {type}
                {category}
            </MobileFilters>
        );
    }

    return (
        <div className="flex flex-row flex-wrap items-center gap-3 border p-4">
            {type}
            {dateRange}
            {category}
            <ClearFilter
                filters={filters}
                defaults={defaults}
                onClear={() => applyFilters(defaults, defaults)}
            />
        </div>
    );
};
