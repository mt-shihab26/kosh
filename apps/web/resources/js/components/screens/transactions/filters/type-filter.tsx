import type { TTransactionTypeOption } from "@/types/options";

import { TabsInput } from "@/components/forms/tabs-input";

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
        <TabsInput<TTransactionTypeOption["value"] | "all">
            label="Type"
            hideLabel
            options={[{ value: "all", label: "All types" }, ...types]}
            value={value || "all"}
            onChange={(type) => onChange(type === "all" ? "" : type)}
        />
    );
};
