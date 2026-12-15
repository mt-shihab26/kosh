import type { TAccountOption, TCategoryOption, TTransactionTypeOption } from "@/types/options";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { CategoryFilter } from "./category-filter";
import { DateRangeFilter } from "../../../filters/date-range-filter";
import { RiCloseLine } from "@remixicon/react";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { TransactionTypeFilter } from "@/components/filters/transaction-type-filter";
import { Button } from "@/components/ui/button";

type TSort = "latest" | "oldest" | "amount_desc" | "amount_asc";

type TFilters = {
    search: string;
    type: TTransactionTypeOption["value"] | "";
    account_id: string;
    category_id: string;
    from: string;
    to: string;
    sort: TSort;
};

const sortOptions: { value: TSort; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "amount_desc", label: "Largest amount" },
    { value: "amount_asc", label: "Smallest amount" },
];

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

                <SearchFilter
                    label="Search transactions"
                    placeholder="Search by description or category"
                    value={filters.search}
                    onChange={changeSearch}
                />

                <SortFilter
                    options={sortOptions}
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
                <TransactionTypeFilter
                    value={filters.type}
                    types={types}
                    onChange={(type) => applyFilters({ ...filters, type }, defaults)}
                />

                <AccountSelectInput
                    label="Account"
                    hideLabel
                    className="md:w-auto"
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
