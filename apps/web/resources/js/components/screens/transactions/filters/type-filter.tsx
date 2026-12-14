import type { TTransactionTypeOption } from "@/types/options";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export const TypeFilter = ({
    value,
    types,
    onChange,
}: {
    value: TTransactionTypeOption["value"] | "";
    types: TTransactionTypeOption[];
    onChange: (value: TTransactionTypeOption["value"] | "") => void;
}) => {
    return (
        <RadioGroup
            aria-label="Type"
            className="flex flex-wrap items-center gap-6"
            value={value}
            onValueChange={(type) => onChange(type as TTransactionTypeOption["value"] | "")}
        >
            {[{ value: "", label: "All types" }, ...types].map((type) => (
                <Label key={type.value || "all"} className="flex items-center gap-2 font-normal">
                    <RadioGroupItem value={type.value} />
                    {type.label}
                </Label>
            ))}
        </RadioGroup>
    );
};
