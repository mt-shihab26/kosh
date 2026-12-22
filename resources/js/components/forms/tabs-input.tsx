import { useId } from "react";
import { cn } from "@/lib/utils";

import { FormField } from "./form-field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const TabsInput = <TValue extends string>({
    id,
    name,
    label,
    hideLabel,
    error,
    className,
    listClassName,
    options,
    value,
    onChange,
}: {
    id?: string;
    name?: string;
    label?: string;
    hideLabel?: boolean;
    error?: string;
    className?: string;
    listClassName?: string;
    options: { value: TValue; label: string; className?: string }[];
    value: TValue;
    onChange: (value: TValue) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    return (
        <FormField
            id={inputId}
            label={label}
            hideLabel={hideLabel}
            error={error}
            className={className}
        >
            <Tabs value={value} onValueChange={(selected) => onChange(selected as TValue)}>
                <TabsList
                    id={inputId}
                    className={listClassName}
                    aria-labelledby={label ? `${inputId}-label` : undefined}
                    aria-invalid={error ? true : undefined}
                >
                    {options.map((option) => (
                        <TabsTrigger
                            key={option.value}
                            className={cn("cursor-pointer", option.className)}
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
