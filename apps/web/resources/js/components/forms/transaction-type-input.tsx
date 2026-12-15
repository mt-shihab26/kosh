import type { TTransactionTypeOption } from "@/types/options";

import { useId } from "react";
import { cn } from "cn";

import { FormField } from "./form-field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ACTIVE_CLASS_NAMES: Record<TTransactionTypeOption["value"], string> = {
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
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <Tabs
                value={value}
                onValueChange={(selected) => onChange(selected as TTransactionTypeOption["value"])}
            >
                <TabsList
                    id={inputId}
                    aria-labelledby={label ? `${inputId}-label` : undefined}
                    aria-invalid={error ? true : undefined}
                >
                    {options.map((option) => (
                        <TabsTrigger
                            key={option.value}
                            className={cn("cursor-pointer", ACTIVE_CLASS_NAMES[option.value])}
                            value={option.value}
                        >
                            {option.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </FormField>
    );
};
