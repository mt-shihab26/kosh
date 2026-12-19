import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";

import { activeFilterClassName, borderedInputClassName } from "@/components/forms/form-field";

export const SortFilter = <TSort extends string>({
    options,
    value,
    isActive = false,
    onChange,
}: {
    options: { value: TSort; label: string }[];
    value: TSort;
    isActive?: boolean;
    onChange: (value: TSort) => void;
}) => {
    return (
        <Select items={options} value={value} onValueChange={(sort) => onChange(sort as TSort)}>
            <SelectTrigger
                aria-label="Sort"
                className={cn(
                    "w-full cursor-pointer md:w-44",
                    borderedInputClassName,
                    isActive && activeFilterClassName,
                )}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem
                        className="cursor-pointer *:[span]:last:text-primary"
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
