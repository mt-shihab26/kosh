import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";

import { useId } from "react";
import { formatCurrencySymbol } from "@/lib/formats";

import { FormField } from "./form-field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export const AmountInput = ({
    id,
    label,
    error,
    hideLabel,
    className,
    currency,
    value,
    onChange,
    ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
    label?: string;
    error?: string;
    hideLabel?: boolean;
    currency: TCurrency;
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
            hideLabel={hideLabel}
            className={className}
        >
            <InputGroup className="border-input has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[aria-invalid=true]]:border-destructive dark:has-[[aria-invalid=true]]:border-destructive/50">
                <InputGroupAddon className="pl-3 text-foreground">{formatCurrencySymbol(currency)}</InputGroupAddon>
                <InputGroupInput
                    id={inputId}
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    className="pr-3 tabular-nums"
                    value={value}
                    onChange={(e) => onChange?.(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    {...props}
                />
            </InputGroup>
        </FormField>
    );
};
