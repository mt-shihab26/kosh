import type { TTransactionTypeOption } from "@/types/options";

import { useIsMobile } from "@/hooks/use-mobile";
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
    const isMobile = useIsMobile();

    return (
        <TabsInput<TTransactionTypeOption["value"] | "all">
            label="Type"
            hideLabel
            listClassName="w-full md:w-fit"
            options={[
                { value: "all", label: isMobile ? "All" : "All types" },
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
