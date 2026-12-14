import type { ComponentProps } from "react";

import { useId } from "react";

import { borderedInputClassName, FormField } from "./form-field";
import { Textarea } from "@/components/ui/textarea";

export const TextareaInput = ({
    id,
    label,
    error,
    className,
    value,
    onChange,
    ...props
}: Omit<ComponentProps<"textarea">, "value" | "onChange"> & {
    label?: string;
    error?: string;
    value: string;
    onChange: (value: string) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <Textarea
                className={borderedInputClassName}
                id={inputId}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={error ? true : undefined}
                {...props}
            />
        </FormField>
    );
};
