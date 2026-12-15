import type { TAccountOption, TCategoryOption, TTransactionTypeOption } from "@/types/options";
import type { ComponentProps } from "react";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { CategoryFilter } from "./category-filter";
import { DateRangeFilter } from "./date-range-filter";
import { SearchFilter } from "./search-filter";
import { RiCloseLine } from "@remixicon/react";
import { SortFilter } from "./sort-filter";
import { TypeFilter } from "./type-filter";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { Button } from "@/components/ui/button";

type TFilters = {
    search: string;
    type: ComponentProps<typeof TypeFilter>["value"];
    account_id: string;
    category_id: string;
    from: string;
    to: string;
    sort: ComponentProps<typeof SortFilter>["value"];
};

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("transactions.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["transactions", "filters", "defaults"],
    });
};

export const Filters = ({
    filters,
    defaults,
    types,
    accounts,
    categories,
}: {
    filters: TFilters;
    defaults: TFilters;
    types: TTransactionTypeOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
}) => {
    const changeSearch = useCallback(
        (search: string) => applyFilters({ ...filters, search }, defaults),
        [filters, defaults],
    );

    const hasFilters = (Object.keys(defaults) as (keyof TFilters)[]).some(
        (key) => filters[key] !== defaults[key],
    );

    return (
        <div className="flex flex-col gap-3 border p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <DateRangeFilter
                    value={{ from: filters.from, to: filters.to }}
                    onChange={({ from, to }) => applyFilters({ ...filters, from, to }, defaults)}
                />

                <SearchFilter value={filters.search} onChange={changeSearch} />

                <TypeFilter
                    value={filters.type}
                    types={types}
                    onChange={(type) => applyFilters({ ...filters, type }, defaults)}
                />

                <SortFilter
                    value={filters.sort}
                    onChange={(sort) => applyFilters({ ...filters, sort }, defaults)}
                />

                {hasFilters && (
                    <Button
                        className="cursor-pointer"
                        variant="ghost"
                        onClick={() => applyFilters(defaults, defaults)}
                    >
                        <RiCloseLine className="size-4" />
                        Clear
                    </Button>
                )}
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
                <AccountSelectInput
                    label="Account"
                    hideLabel
                    className="md:w-56"
                    emptyLabel="All accounts"
                    includeArchived
                    accounts={accounts}
                    value={filters.account_id}
                    onChange={(account_id) => applyFilters({ ...filters, account_id }, defaults)}
                />

                <CategoryFilter
                    value={filters.category_id}
                    categories={categories}
                    onChange={(category_id) => applyFilters({ ...filters, category_id }, defaults)}
                />
            </div>
        </div>
    );
};
