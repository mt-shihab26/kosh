import type { TAccountType } from "@/types/enums";
import type { TAccountTypeOption } from "@/types/options";
import type { ComponentProps } from "react";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { RiCloseLine } from "@remixicon/react";
import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { StatusFilter } from "@/components/filters/status-filter";
import { AccountTypeFilter } from "@/components/filters/account-type-filter";
import { Button } from "@/components/ui/button";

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
                <SearchFilter
                    label="Search accounts"
                    placeholder="Search by name or description"
                    value={filters.search}
                    onChange={changeSearch}
                />

                <StatusFilter
                    value={filters.status}
                    onChange={(status) => applyFilters({ ...filters, status }, defaults)}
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

            <AccountTypeFilter
                value={filters.type}
                types={types}
                onChange={(type) => applyFilters({ ...filters, type }, defaults)}
            />
        </div>
    );
};
