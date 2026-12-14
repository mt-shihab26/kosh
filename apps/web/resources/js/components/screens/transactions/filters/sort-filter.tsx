import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { borderedInputClassName } from "@/components/forms/form-field";

type TSort = "latest" | "oldest" | "amount_desc" | "amount_asc";

const sortOptions: { value: TSort; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "amount_desc", label: "Largest amount" },
    { value: "amount_asc", label: "Smallest amount" },
];

export const SortFilter = ({
    value,
    onChange,
}: {
    value: TSort;
    onChange: (value: TSort) => void;
}) => {
    return (
        <Select items={sortOptions} value={value} onValueChange={(sort) => onChange(sort as TSort)}>
            <SelectTrigger
                aria-label="Sort"
                className={`cursor-pointer md:w-44 ${borderedInputClassName}`}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {sortOptions.map((option) => (
                    <SelectItem className="cursor-pointer" key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
