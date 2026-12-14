import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { TCategoryOption } from "@/types/options";

export const ParentFilter = ({
    value,
    parents,
    onChange,
}: {
    value: string;
    parents: TCategoryOption[];
    onChange: (value: string) => void;
}) => {
    const options = [{ value: "", label: "All parents" }, ...parents];

    return (
        <Select items={options} value={value} onValueChange={(parent) => onChange(parent ?? "")}>
            <SelectTrigger aria-label="Parent category" className="md:w-44">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value || "all"} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
