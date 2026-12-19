import type {
    TAccountOption,
    TCategoryOption,
    TTagOption,
    TTransactionTypeOption,
} from "@/types/options";

import { router } from "@inertiajs/react";
import { useCallback } from "react";
import { activeFilterClassName } from "@/components/forms/form-field";
import { useIsMobile } from "@/hooks/use-mobile";
import { countActiveFilters } from "@/components/filters/mobile-filters";

import { CategoryFilter } from "./category-filter";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { MonthSwitcher } from "@/components/filters/month-switcher";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { SelectInput } from "@/components/forms/select-input";
import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { TransactionTypeFilter } from "@/components/filters/transaction-type-filter";
import { ClearFilter } from "@/components/filters/clear-filter";
import { MobileFilters } from "@/components/filters/mobile-filters";

type TSort = "latest" | "oldest" | "amount_desc" | "amount_asc";

type TFilters = {
    search: string;
    type: TTransactionTypeOption["value"] | "";
    account_id: string;
    category_id: string;
    tag_id: string;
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
    tags,
}: {
    filters: TFilters;
    defaults: TFilters;
    types: TTransactionTypeOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    tags: TTagOption[];
}) => {
    const isMobile = useIsMobile();
    const changeSearch = useCallback(
        (search: string) => applyFilters({ ...filters, search }, defaults),
        [filters, defaults],
    );

    const dateRange = (
        <DateRangeFilter
            value={{ from: filters.from, to: filters.to }}
            isActive={filters.from !== defaults.from || filters.to !== defaults.to}
            onChange={({ from, to }) => applyFilters({ ...filters, from, to }, defaults)}
        />
    );

    const monthSwitcher = (
        <MonthSwitcher
            value={{ from: filters.from, to: filters.to }}
            className={isMobile ? "w-full" : undefined}
            onChange={({ from, to }) => applyFilters({ ...filters, from, to }, defaults)}
        />
    );

    const search = (
        <SearchFilter
            label="Search transactions"
            placeholder="Search by description, category or tag"
            value={filters.search}
            onChange={changeSearch}
        />
    );

    const sort = (
        <SortFilter
            options={sortOptions}
            value={filters.sort}
            isActive={filters.sort !== defaults.sort}
            onChange={(sort) => applyFilters({ ...filters, sort }, defaults)}
        />
    );

    const type = (
        <TransactionTypeFilter
            value={filters.type}
            types={types}
            onChange={(type) => applyFilters({ ...filters, type }, defaults)}
        />
    );

    const account = (
        <AccountSelectInput
            label="Account"
            hideLabel
            className="md:w-auto"
            emptyLabel="All accounts"
            includeArchived
            accounts={accounts}
            triggerClassName={
                filters.account_id !== defaults.account_id ? activeFilterClassName : undefined
            }
            value={filters.account_id}
            onChange={(account_id) => applyFilters({ ...filters, account_id }, defaults)}
        />
    );

    const category = (
        <CategoryFilter
            value={filters.category_id}
            categories={categories}
            onChange={(category_id) => applyFilters({ ...filters, category_id }, defaults)}
        />
    );

    const tag = (
        <SelectInput
            label="Tag"
            hideLabel
            className="md:w-auto"
            triggerClassName={
                filters.tag_id !== defaults.tag_id ? activeFilterClassName : undefined
            }
            options={[
                { value: "", label: "All tags" },
                ...tags.map((tag) => ({ ...tag, label: `#${tag.label}` })),
            ]}
            value={filters.tag_id}
            onChange={(tag_id) => applyFilters({ ...filters, tag_id }, defaults)}
        />
    );

    if (isMobile) {
        return (
            <div className="flex flex-col gap-2">
                {monthSwitcher}
                <MobileFilters
                    search={search}
                    activeCount={countActiveFilters(filters, defaults, ["search", "to"])}
                    onClear={() => applyFilters(defaults, defaults)}
                >
                    {dateRange}
                    {type}
                    {account}
                    {category}
                    {tag}
                    {sort}
                </MobileFilters>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 border p-4">
            <div className="flex flex-row items-center gap-3">
                {monthSwitcher}
                {dateRange}
                {search}
                {sort}
                <ClearFilter
                    filters={filters}
                    defaults={defaults}
                    onClear={() => applyFilters(defaults, defaults)}
                />
            </div>

            <div className="flex flex-row flex-wrap items-center gap-3">
                {type}
                {account}
                {category}
                {tag}
            </div>
        </div>
    );
};
