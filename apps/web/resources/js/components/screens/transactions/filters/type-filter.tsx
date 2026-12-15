import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { TTransactionTypeOption } from "@/types/options";

import { borderedInputClassName } from "@/components/forms/form-field";

export const TypeFilter = ({
    value,
    types,
    onChange,
}: {
    value: TTransactionTypeOption["value"] | "";
    types: TTransactionTypeOption[];
    onChange: (value: TTransactionTypeOption["value"] | "") => void;
}) => {
    const items = [{ value: "", label: "All types" }, ...types];

    return (
        <Select
            items={items}
            value={value}
            onValueChange={(type) => onChange((type ?? "") as TTransactionTypeOption["value"] | "")}
        >
            <SelectTrigger
                aria-label="Type"
                className={`cursor-pointer md:w-44 ${borderedInputClassName}`}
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
