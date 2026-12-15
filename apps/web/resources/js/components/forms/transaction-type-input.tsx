import type { TTransactionTypeOption } from "@/types/options";

import { TabsInput } from "./tabs-input";

/**
 * The active tab's color for each transaction type: green income, red expense, blue transfer.
 */
export const TRANSACTION_TYPE_CLASS_NAMES: Record<TTransactionTypeOption["value"], string> = {
    income: "data-active:bg-emerald-600 data-active:text-white dark:data-active:border-emerald-600 dark:data-active:bg-emerald-600 dark:data-active:text-white",
    expense:
        "data-active:bg-destructive data-active:text-white dark:data-active:border-destructive dark:data-active:bg-destructive dark:data-active:text-white",
    transfer:
        "data-active:bg-sky-600 data-active:text-white dark:data-active:border-sky-600 dark:data-active:bg-sky-600 dark:data-active:text-white",
};

export const TransactionTypeInput = ({
    id,
    name,
    label,
    error,
    className,
    options,
    value,
    onChange,
}: {
    id?: string;
    name?: string;
    label?: string;
    error?: string;
    className?: string;
    options: TTransactionTypeOption[];
    value: TTransactionTypeOption["value"];
    onChange: (value: TTransactionTypeOption["value"]) => void;
}) => {
    return (
        <TabsInput<TTransactionTypeOption["value"]>
            id={id}
            name={name}
            label={label}
            error={error}
            className={className}
            options={options.map((option) => ({
                ...option,
                className: TRANSACTION_TYPE_CLASS_NAMES[option.value],
            }))}
            value={value}
            onChange={onChange}
        />
    );
};
