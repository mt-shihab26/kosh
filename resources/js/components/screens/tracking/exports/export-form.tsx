import type { TAccountOption, TCategoryOption, TTagOption } from "@/types/options";

import { useState } from "react";

import { RiDownload2Line } from "@remixicon/react";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { CategoryFilter } from "@/components/screens/tracking/transactions/filters/category-filter";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type TType = "" | "income" | "expense" | "transfer";

const typeOptions: { value: TType; label: string }[] = [
    { value: "", label: "All types" },
    { value: "income", label: "Income" },
    { value: "expense", label: "Expense" },
    { value: "transfer", label: "Transfers" },
];

export const ExportForm = ({
    accounts,
    categories,
    tags,
}: {
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    tags: TTagOption[];
}) => {
    const [filters, setFilters] = useState({
        account_id: "",
        type: "" as TType,
        category_id: "",
        tag_id: "",
        from: "",
        to: "",
    });

    const change = <TKey extends keyof typeof filters>(
        key: TKey,
        value: (typeof filters)[TKey],
    ): void => setFilters((current) => ({ ...current, [key]: value }));

    const isReversed = filters.from !== "" && filters.to !== "" && filters.from > filters.to;

    const href = route(
        "exports.download",
        Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "")),
    );

    return (
        <div className="flex flex-col gap-6">
            <p className="text-sm text-muted-foreground">
                Download your transactions as a CSV file, oldest first. Leave a filter empty to
                include everything. The file can be imported again.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
                <AccountSelectInput
                    label="Account"
                    emptyLabel="All accounts"
                    includeArchived
                    accounts={accounts}
                    value={filters.account_id}
                    onChange={(value) => change("account_id", value)}
                />
                <SelectInput<TType>
                    label="Type"
                    options={typeOptions}
                    value={filters.type}
                    onChange={(value) => change("type", value)}
                />
                <div className="grid gap-2 sm:col-span-2">
                    <Label>Category</Label>
                    <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
                        <CategoryFilter
                            categories={categories}
                            value={filters.category_id}
                            onChange={(value) => change("category_id", value)}
                        />
                    </div>
                </div>
                <SelectInput
                    label="Tag"
                    className="sm:col-span-2"
                    options={[
                        { value: "", label: "All tags" },
                        ...tags.map((tag) => ({ value: tag.value, label: `#${tag.label}` })),
                    ]}
                    value={filters.tag_id}
                    onChange={(value) => change("tag_id", value)}
                />
                <TextInput
                    label="From"
                    type="date"
                    value={filters.from}
                    max={filters.to || undefined}
                    onChange={(value) => change("from", value)}
                />
                <TextInput
                    label="To"
                    type="date"
                    value={filters.to}
                    min={filters.from || undefined}
                    onChange={(value) => change("to", value)}
                    error={isReversed ? "Choose a date on or after the from date." : undefined}
                />
            </div>

            <div>
                {isReversed ? (
                    <Button disabled>
                        <RiDownload2Line className="size-4" />
                        Download CSV
                    </Button>
                ) : (
                    <Button
                        className="cursor-pointer"
                        nativeButton={false}
                        render={<a href={href} download />}
                    >
                        <RiDownload2Line className="size-4" />
                        Download CSV
                    </Button>
                )}
            </div>
        </div>
    );
};
