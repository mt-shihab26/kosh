import { useId } from "react";

import { FormField } from "./form-field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export const RadioInput = <TValue extends string>({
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
    options: { value: TValue; label: string }[];
    value: TValue;
    onChange: (value: TValue) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <RadioGroup
                name={name}
                aria-labelledby={label ? `${inputId}-label` : undefined}
                aria-invalid={error ? true : undefined}
                className="flex flex-wrap items-center gap-6"
                value={value}
                onValueChange={(selected) => onChange(selected as TValue)}
            >
                {options.map((option) => (
                    <Label
                        key={option.value}
                        className="flex cursor-pointer items-center gap-2 font-normal"
                    >
                        <RadioGroupItem className="cursor-pointer" value={option.value} />
                        {option.label}
                    </Label>
                ))}
            </RadioGroup>
        </FormField>
    );
};
