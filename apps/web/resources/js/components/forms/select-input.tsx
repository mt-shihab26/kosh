import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { ReactNode } from "react";

import { useId } from "react";

import { borderedInputClassName, FormField } from "./form-field";

export const SelectInput = <TValue extends string>({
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
    options: { value: TValue; label: string; icon?: ReactNode }[];
    value: TValue;
    onChange: (value: TValue) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <Select
                name={name}
                items={options}
                value={value}
                onValueChange={(selected) => onChange((selected ?? "") as TValue)}
            >
                <SelectTrigger
                    id={inputId}
                    className={`w-full cursor-pointer ${borderedInputClassName}`}
                    aria-labelledby={label ? `${inputId}-label` : undefined}
                    aria-invalid={error ? true : undefined}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem
                            className="cursor-pointer"
                            key={option.value || "none"}
                            value={option.value}
                        >
                            {option.icon}
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FormField>
    );
};
