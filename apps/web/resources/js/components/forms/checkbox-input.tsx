import type { ComponentProps } from "react";

import { useId } from "react";
import { cn } from "@/lib/utils";

import { InputError } from "./input-error";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export const CheckboxInput = ({
    id,
    label,
    labelClassName,
    error,
    className,
    checked,
    onChange,
    ...props
}: Omit<ComponentProps<typeof Checkbox>, "checked" | "onCheckedChange" | "onChange"> & {
    label: string;
    labelClassName?: string;
    error?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;

    return (
        <div className={cn("grid gap-2", className)}>
            <div className="flex items-center gap-3">
                <Checkbox
                    className="cursor-pointer"
                    id={inputId}
                    checked={checked}
                    onCheckedChange={(value) => onChange(value)}
                    aria-invalid={error ? true : undefined}
                    {...props}
                />
                <Label htmlFor={inputId} className={labelClassName}>
                    {label}
                </Label>
            </div>
            <InputError message={error} />
        </div>
    );
};
