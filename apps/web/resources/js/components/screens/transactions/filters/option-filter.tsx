import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { borderedInputClassName } from "@/components/forms/form-field";

import { formatArchivedLabel } from "@/lib/formats";

export const OptionFilter = ({
    label,
    allLabel,
    value,
    options,
    onChange,
}: {
    label: string;
    allLabel: string;
    value: string;
    options: { value: string; label: string; archived: boolean }[];
    onChange: (value: string) => void;
}) => {
    const items = [
        { value: "", label: allLabel },
        ...options.map((option) => ({
            value: option.value,
            label: formatArchivedLabel(option.label, option.archived),
        })),
    ];

    return (
        <Select items={items} value={value} onValueChange={(selected) => onChange(selected ?? "")}>
            <SelectTrigger
                aria-label={label}
                className={`cursor-pointer md:w-56 ${borderedInputClassName}`}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {items.map((item) => (
                    <SelectItem
                        className="cursor-pointer"
                        key={item.value || "all"}
                        value={item.value}
                    >
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
