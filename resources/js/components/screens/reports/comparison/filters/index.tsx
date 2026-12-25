import type { TCategoryOption } from "@/types/options";

import { router } from "@inertiajs/react";

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { CategoryFilter } from "@/components/screens/tracking/transactions/filters/category-filter";
import { ClearFilter } from "@/components/filters/clear-filter";
import { activeFilterClassName } from "@/components/forms/form-field";
import { SelectInput } from "@/components/forms/select-input";
import { TabsInput } from "@/components/forms/tabs-input";
import { TRANSACTION_TYPE_CLASS_NAMES } from "@/components/forms/transaction-type-input";
import { formatDateInput, formatMonth } from "@/lib/formats";

type TType = "expense" | "income";

type TMonths = "3" | "6" | "12";

type TFilters = {
    type: TType;
    category_id: string;
    months: TMonths;
    to: string;
};

const typeOptions: { value: TType; label: string; className: string }[] = [
    { value: "expense", label: "Spending", className: TRANSACTION_TYPE_CLASS_NAMES.expense },
    { value: "income", label: "Income", className: TRANSACTION_TYPE_CLASS_NAMES.income },
];

const monthOptions: { value: TMonths; label: string }[] = [
    { value: "3", label: "3 months" },
    { value: "6", label: "6 months" },
    { value: "12", label: "12 months" },
];

const shiftMonth = (month: string, by: number): string => {
    const [year, number] = month.split("-").map(Number);

    return formatDateInput(new Date(year, number - 1 + by, 1)).slice(0, 7);
};

export const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("reports.comparison.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["comparison", "filters", "defaults"],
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
    const months = Number(filters.months);
    const from = shiftMonth(filters.to, 1 - months);
    const thisMonth = formatDateInput().slice(0, 7);
    const isLatest = filters.to >= thisMonth;
    const later = shiftMonth(filters.to, months);

    return (
        <div className="flex flex-col gap-3 border p-4 md:flex-row md:flex-wrap md:items-center">
            <TabsInput<TType>
                label="Type"
                hideLabel
                listClassName="w-full md:w-fit"
                options={typeOptions}
                value={filters.type}
                onChange={(type) => applyFilters({ ...filters, type, category_id: "" }, defaults)}
            />

            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="size-10 cursor-pointer"
                    aria-label="Earlier months"
                    onClick={() =>
                        applyFilters({ ...filters, to: shiftMonth(filters.to, -months) }, defaults)
                    }
                >
                    <RiArrowLeftSLine className="size-4" />
                </Button>
                <span className="flex-1 px-2 text-center text-sm whitespace-nowrap tabular-nums md:flex-none">
                    {formatMonth(from, true)} – {formatMonth(filters.to, true)}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="size-10 cursor-pointer"
                    aria-label="Later months"
                    disabled={isLatest}
                    onClick={() =>
                        applyFilters(
                            { ...filters, to: later > thisMonth ? thisMonth : later },
                            defaults,
                        )
                    }
                >
                    <RiArrowRightSLine className="size-4" />
                </Button>
            </div>

            <SelectInput<TMonths>
                label="Months"
                hideLabel
                className="md:w-auto"
                triggerClassName={
                    filters.months !== defaults.months ? activeFilterClassName : undefined
                }
                options={monthOptions}
                value={filters.months}
                onChange={(months) => applyFilters({ ...filters, months }, defaults)}
            />

            <CategoryFilter
                value={filters.category_id}
                categories={categories}
                onChange={(category_id) => applyFilters({ ...filters, category_id }, defaults)}
            />

            <ClearFilter
                filters={filters}
                defaults={defaults}
                onClear={() => applyFilters(defaults, defaults)}
            />
        </div>
    );
};
