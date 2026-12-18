import type { TAccountType } from "@/types/enums";
import type { TAccountTypeOption } from "@/types/options";
import type { ComponentProps } from "react";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { StatusFilter } from "@/components/filters/status-filter";
import { AccountTypeFilter } from "@/components/filters/account-type-filter";
import { ClearFilter } from "@/components/filters/clear-filter";
import { countActiveFilters, MobileFilters } from "@/components/filters/mobile-filters";
import { useIsMobile } from "@/hooks/use-mobile";

type TSort = "latest" | "oldest" | "name_asc" | "name_desc";

type TFilters = {
    search: string;
    type: TAccountType | "";
    status: ComponentProps<typeof StatusFilter>["value"];
    sort: TSort;
};

const sortOptions: { value: TSort; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name_asc", label: "Name A–Z" },
    { value: "name_desc", label: "Name Z–A" },
];

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("accounts.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["accounts", "filters", "defaults"],
    });
};

export const Filters = ({
    filters,
    defaults,
    types,
}: {
    filters: TFilters;
    defaults: TFilters;
    types: TAccountTypeOption[];
}) => {
    const isMobile = useIsMobile();
    const changeSearch = useCallback(
        (search: string) => applyFilters({ ...filters, search }, defaults),
        [filters, defaults],
    );

    const search = (
        <SearchFilter
            label="Search accounts"
            placeholder="Search by name or description"
            value={filters.search}
            onChange={changeSearch}
        />
    );

    const status = (
        <StatusFilter
            value={filters.status}
            onChange={(status) => applyFilters({ ...filters, status }, defaults)}
        />
    );

    const sort = (
        <SortFilter
            options={sortOptions}
            value={filters.sort}
            onChange={(sort) => applyFilters({ ...filters, sort }, defaults)}
        />
    );

    const type = (
        <AccountTypeFilter
            value={filters.type}
            types={types}
            onChange={(type) => applyFilters({ ...filters, type }, defaults)}
        />
    );

    if (isMobile) {
        return (
            <MobileFilters
                search={search}
                activeCount={countActiveFilters(filters, defaults, ["search"])}
                onClear={() => applyFilters(defaults, defaults)}
            >
                {type}
                {status}
                {sort}
            </MobileFilters>
        );
    }

    return (
        <div className="flex flex-col gap-3 border p-4">
            <div className="flex flex-row items-center gap-3">
                {search}
                {status}
                {sort}
                <ClearFilter
                    filters={filters}
                    defaults={defaults}
                    onClear={() => applyFilters(defaults, defaults)}
                />
            </div>

            {type}
        </div>
    );
};
