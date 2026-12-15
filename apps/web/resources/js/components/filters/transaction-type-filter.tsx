import type { TTransactionTypeOption } from "@/types/options";

import { TabsInput } from "@/components/forms/tabs-input";
import { TRANSACTION_TYPE_CLASS_NAMES } from "@/components/forms/transaction-type-input";

export const TransactionTypeFilter = ({
    types,
    value,
    onChange,
}: {
    types: TTransactionTypeOption[];
    value: TTransactionTypeOption["value"] | "";
    onChange: (value: TTransactionTypeOption["value"] | "") => void;
}) => {
    return (
        <TabsInput<TTransactionTypeOption["value"] | "all">
            label="Type"
            hideLabel
            options={[
                { value: "all", label: "All types" },
                ...types.map((type) => ({
                    ...type,
                    className: TRANSACTION_TYPE_CLASS_NAMES[type.value],
                })),
            ]}
            value={value || "all"}
            onChange={(type) => onChange(type === "all" ? "" : type)}
        />
    );
};
