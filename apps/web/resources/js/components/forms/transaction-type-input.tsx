import type { TTransactionTypeOption } from "@/types/options";

import { TabsInput } from "./tabs-input";

/**
 * The active tab's color for each transaction type: green income, red expense, blue transfer.
 */
export const TRANSACTION_TYPE_CLASS_NAMES: Record<TTransactionTypeOption["value"], string> = {
    income: "data-active:bg-income data-active:text-white dark:data-active:border-income dark:data-active:bg-income dark:data-active:text-background",
    expense:
        "data-active:bg-expense data-active:text-white dark:data-active:border-expense dark:data-active:bg-expense dark:data-active:text-background",
    transfer:
        "data-active:bg-transfer data-active:text-white dark:data-active:border-transfer dark:data-active:bg-transfer dark:data-active:text-background",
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
