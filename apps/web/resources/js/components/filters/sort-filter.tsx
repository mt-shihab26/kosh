import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { borderedInputClassName } from "@/components/forms/form-field";

export const SortFilter = <TSort extends string>({
    options,
    value,
    onChange,
}: {
    options: { value: TSort; label: string }[];
    value: TSort;
    onChange: (value: TSort) => void;
}) => {
    return (
        <Select items={options} value={value} onValueChange={(sort) => onChange(sort as TSort)}>
            <SelectTrigger
                aria-label="Sort"
                className={`w-full cursor-pointer md:w-44 ${borderedInputClassName}`}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem className="cursor-pointer" key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
