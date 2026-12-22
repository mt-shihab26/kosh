import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { countActiveFilters, MobileFilters } from "@/components/filters/mobile-filters";

type TSort = "latest" | "oldest" | "name_asc" | "name_desc";

type TFilters = {
    search: string;
    sort: TSort;
};

const sortOptions: { value: TSort; label: string }[] = [
    { value: "name_asc", label: "Name A–Z" },
    { value: "name_desc", label: "Name Z–A" },
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
];

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("tags.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["tags", "filters", "defaults"],
    });
};

export const Filters = ({ filters, defaults }: { filters: TFilters; defaults: TFilters }) => {
    const changeSearch = useCallback(
        (search: string) => applyFilters({ ...filters, search }, defaults),
        [filters, defaults],
    );

    const search = (
        <SearchFilter
            label="Search tags"
            placeholder="Search by name or description"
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

    return (
        <MobileFilters
            search={search}
            activeCount={countActiveFilters(filters, defaults, ["search"])}
            onClear={() => applyFilters(defaults, defaults)}
        >
            {sort}
        </MobileFilters>
    );
};
