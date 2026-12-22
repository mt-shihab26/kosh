import type { ComponentProps, ReactNode } from "react";

import { useId } from "react";
import { usePasswordVisibility } from "@/hooks/use-password-visibility";
import { cn } from "@/lib/utils";

import { borderedInputClassName, FormField } from "./form-field";
import { Input } from "@/components/ui/input";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";

export const PasswordInput = ({
    id,
    label,
    error,
    action,
    hideLabel,
    className,
    value,
    onChange,
    ...props
}: Omit<ComponentProps<"input">, "type" | "value" | "onChange"> & {
    label?: string;
    error?: string;
    action?: ReactNode;
    hideLabel?: boolean;
    value: string;
    onChange: (value: string) => void;
}) => {
    const [showPassword, toggleShowPassword] = usePasswordVisibility();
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
            <div className="relative">
                <Input
                    id={inputId}
                    type={showPassword ? "text" : "password"}
                    className={cn(borderedInputClassName, "pr-10")}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    {...props}
                />
                <button
                    type="button"
                    onClick={toggleShowPassword}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                >
                    {showPassword ? (
                        <RiEyeOffLine className="size-4.5" />
                    ) : (
                        <RiEyeLine className="size-4.5" />
                    )}
                </button>
            </div>
        </FormField>
    );
};
