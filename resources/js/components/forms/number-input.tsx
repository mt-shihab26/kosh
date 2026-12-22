import type { ReactNode } from "react";

import { useId } from "react";
import { cn } from "@/lib/utils";

import { NumericFormat } from "react-number-format";
import { borderedInputClassName, FormField } from "./form-field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export const NumberInput = ({
    id,
    name,
    label,
    error,
    hideLabel,
    action,
    className,
    value,
    onChange,
    decimalScale = 0,
    allowNegative = false,
    prefix,
    size = "default",
    max,
    placeholder,
    required,
    disabled,
    autoFocus,
}: {
    id?: string;
    name?: string;
    label?: string;
    error?: string;
    hideLabel?: boolean;
    action?: ReactNode;
    className?: string;
    value: string;
    onChange?: (value: string) => void;
    decimalScale?: number;
    allowNegative?: boolean;
    prefix?: ReactNode;
    size?: "default" | "lg";
    max?: number;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    autoFocus?: boolean;
}) => {
    const generatedId = useId();
    const inputId = id ?? name ?? generatedId;

    const field = (
        <NumericFormat
            id={inputId}
            name={name}
            value={value}
            onValueChange={(values) => onChange?.(values.value)}
            thousandSeparator=","
            decimalSeparator="."
            decimalScale={decimalScale}
            allowNegative={allowNegative}
            allowLeadingZeros={false}
            isAllowed={(values) => max === undefined || Math.abs(values.floatValue ?? 0) <= max}
            inputMode={decimalScale > 0 ? "decimal" : "numeric"}
            onFocus={(event) => {
                if (value !== "" && Number(value) === 0) {
                    event.currentTarget.select();
                }
            }}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoFocus={autoFocus}
            aria-invalid={error ? true : undefined}
            customInput={prefix === undefined ? Input : InputGroupInput}
            className={cn(
                "tabular-nums",
                prefix === undefined ? borderedInputClassName : "pr-3",
                size === "lg" &&
                    cn("text-lg font-medium md:text-lg", prefix === undefined ? "h-12" : "h-auto"),
            )}
        />
    );

    return (
        <FormField
            id={inputId}
            label={label}
            error={error}
            hideLabel={hideLabel}
            action={action}
            className={className}
        >
            {prefix === undefined ? (
                field
            ) : (
                <InputGroup
                    className={cn(
                        "border-input has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[aria-invalid=true]]:border-destructive dark:has-[[aria-invalid=true]]:border-destructive/50",
                        size === "lg" && "h-12",
                    )}
                >
                    <InputGroupAddon
                        className={cn(
                            "pl-3 text-foreground",
                            size === "lg" && "text-lg font-medium",
                        )}
                    >
                        {prefix}
                    </InputGroupAddon>
                    {field}
                </InputGroup>
            )}
        </FormField>
    );
};
