import type { TAccountOption, TCategoryOption, TTransactionTypeOption } from "@/types/options";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { CategoryFilter } from "./category-filter";
import { DateRangeFilter } from "../../../filters/date-range-filter";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { TransactionTypeFilter } from "@/components/filters/transaction-type-filter";
import { ClearFilter } from "@/components/filters/clear-filter";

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

                <ClearFilter
                    filters={filters}
                    defaults={defaults}
                    onClear={() => applyFilters(defaults, defaults)}
                />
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
