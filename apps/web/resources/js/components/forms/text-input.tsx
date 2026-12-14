import type { ComponentProps, ReactNode } from "react";

import { useId } from "react";

import { borderedInputClassName, FormField } from "./form-field";
import { Input } from "@/components/ui/input";

export const TextInput = ({
    id,
    label,
    error,
    action,
    hideLabel,
    className,
    value,
    onChange,
    type = "text",
    ...props
}: Omit<ComponentProps<"input">, "value" | "onChange"> & {
    label?: string;
    error?: string;
    action?: ReactNode;
    hideLabel?: boolean;
    value: string;
    onChange?: (value: string) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;

    return (
        <FormField
            id={inputId}
            label={label}
            error={error}
            action={action}
            hideLabel={hideLabel}
            className={className}
        >
            <Input
                className={borderedInputClassName}
                id={inputId}
                type={type}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                aria-invalid={error ? true : undefined}
                {...props}
            />
        </FormField>
    );
};
