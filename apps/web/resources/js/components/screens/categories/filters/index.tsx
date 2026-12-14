import type { ComponentProps } from "react";

import { router } from "@inertiajs/react";
import { useCallback } from "react";

import { SearchFilter } from "./search-filter";
import { RiCloseLine } from "@remixicon/react";
import { SortFilter } from "./sort-filter";
import { StatusFilter } from "./status-filter";
import { Button } from "@/components/ui/button";

type TFilters = {
    search: string;
    status: ComponentProps<typeof StatusFilter>["value"];
    sort: ComponentProps<typeof SortFilter>["value"];
};

const applyFilters = (filters: TFilters, defaults: TFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value !== defaults[key as keyof TFilters]),
    );

    router.get(route("categories.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["categories", "filters", "defaults"],
    });
};

export const Filters = ({ filters, defaults }: { filters: TFilters; defaults: TFilters }) => {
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
                <SearchFilter value={filters.search} onChange={changeSearch} />

                <StatusFilter
                    value={filters.status}
                    onChange={(status) => applyFilters({ ...filters, status }, defaults)}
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
        </div>
    );
};
