import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { borderedInputClassName } from "@/components/forms/form-field";

type TSort = "latest" | "oldest" | "name_asc" | "name_desc";

const sortOptions: { value: TSort; label: string }[] = [
    { value: "latest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name_asc", label: "Name A–Z" },
    { value: "name_desc", label: "Name Z–A" },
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
