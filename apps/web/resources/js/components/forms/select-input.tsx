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
    hideLabel,
    error,
    className,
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
    options: { value: TValue; label: string; icon?: ReactNode }[];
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
                    <SelectValue className="items-center gap-2">
                        {(selected: TValue) => {
                            const option = options.find((item) => item.value === selected);

                            return (
                                option && (
                                    <>
                                        {option.icon}
                                        <span className="truncate">{option.label}</span>
                                    </>
                                )
                            );
                        }}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent className="w-auto min-w-(--anchor-width)">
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
