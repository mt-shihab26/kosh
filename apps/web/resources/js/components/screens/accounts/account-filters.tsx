import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { TAccountType } from "@/types/enums";
import type { TAccountTypeOption } from "@/types/options";

import { router } from "@inertiajs/react";
import { useEffect, useState } from "react";

import { RiCloseLine, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type TAccountFilters = {
    search: string;
    type: TAccountType | "";
    status: "all" | "active" | "archived";
    sort: "latest" | "oldest" | "name_asc" | "name_desc";
};

const statusOptions: { value: TAccountFilters["status"]; label: string }[] = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "archived", label: "Archived" },
];

const sortOptions: { value: TAccountFilters["sort"]; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name_asc", label: "Name A–Z" },
    { value: "name_desc", label: "Name Z–A" },
];

const applyFilters = (filters: TAccountFilters, defaults: TAccountFilters): void => {
    const query = Object.fromEntries(
        Object.entries(filters).filter(
            ([key, value]) => value !== defaults[key as keyof TAccountFilters],
        ),
    );

    router.get(route("accounts.index"), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["accounts", "filters", "defaults"],
    });
};

export const AccountFilters = ({
    filters,
    defaults,
    types,
}: {
    defaults: TAccountFilters;
    filters: TAccountFilters;
    types: TAccountTypeOption[];
}) => {
    const [search, setSearch] = useState(filters.search);

    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timeout = setTimeout(() => applyFilters({ ...filters, search }, defaults), 300);

        return () => clearTimeout(timeout);
    }, [search, filters, defaults]);

    const hasFilters = (Object.keys(defaults) as (keyof TAccountFilters)[]).some(
        (key) => filters[key] !== defaults[key],
    );

    const clearFilters = (): void => {
        setSearch(defaults.search);
        applyFilters(defaults, defaults);
    };

    return (
        <div className="flex flex-col gap-3 border px-4 pt-1 pb-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                    <RiSearchLine className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        aria-label="Search accounts"
                        placeholder="Search by name or description"
                        className="pl-6"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <Select
                    items={statusOptions}
                    value={filters.status}
                    onValueChange={(value) =>
                        applyFilters(
                            { ...filters, status: value as TAccountFilters["status"] },
                            defaults,
                        )
                    }
                >
                    <SelectTrigger aria-label="Status" className="md:w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    items={sortOptions}
                    value={filters.sort}
                    onValueChange={(value) =>
                        applyFilters(
                            { ...filters, sort: value as TAccountFilters["sort"] },
                            defaults,
                        )
                    }
                >
                    <SelectTrigger aria-label="Sort" className="md:w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {sortOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {hasFilters && (
                    <Button variant="ghost" onClick={clearFilters}>
                        <RiCloseLine className="size-4" />
                        Clear
                    </Button>
                )}
            </div>

            <RadioGroup
                aria-label="Type"
                className="flex flex-wrap items-center gap-6"
                value={filters.type}
                onValueChange={(value) =>
                    applyFilters({ ...filters, type: value as TAccountFilters["type"] }, defaults)
                }
            >
                {[{ value: "", label: "All types" }, ...types].map((type) => (
                    <Label
                        key={type.value || "all"}
                        className="flex items-center gap-2 font-normal"
                    >
                        <RadioGroupItem value={type.value} />
                        {type.label}
                    </Label>
                ))}
            </RadioGroup>
        </div>
    );
};
