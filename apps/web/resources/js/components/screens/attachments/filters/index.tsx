import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { SearchFilter } from "@/components/filters/search-filter";
import { SortFilter } from "@/components/filters/sort-filter";
import { TabsInput } from "@/components/forms/tabs-input";
import { countActiveFilters, MobileFilters } from "@/components/filters/mobile-filters";

type TKind = "all" | "image" | "pdf" | "other";

type TSort = "latest" | "oldest" | "largest" | "name_asc";

type TFilters = {
    search: string;
    kind: TKind;
    sort: TSort;
};

const kindOptions: { value: TKind; label: string }[] = [
    { value: "all", label: "All files" },
    { value: "image", label: "Images" },
    { value: "pdf", label: "PDFs" },
    { value: "other", label: "Other" },
];

const sortOptions: { value: TSort; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "largest", label: "Largest first" },
    { value: "name_asc", label: "Name A–Z" },
];

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("attachments.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["attachments", "filters", "defaults"],
    });
};

export const Filters = ({ filters, defaults }: { filters: TFilters; defaults: TFilters }) => {
    const changeSearch = useCallback(
        (search: string) => applyFilters({ ...filters, search }, defaults),
        [filters, defaults],
    );

    const search = (
        <SearchFilter
            label="Search attachments"
            placeholder="Search by file name or transaction"
            value={filters.search}
            onChange={changeSearch}
        />
    );

    const kind = (
        <TabsInput<TKind>
            label="Kind"
            hideLabel
            listClassName="w-full md:w-fit"
            options={kindOptions}
            value={filters.kind}
            onChange={(kind) => applyFilters({ ...filters, kind }, defaults)}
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
            {kind}
            {sort}
        </MobileFilters>
    );
};
