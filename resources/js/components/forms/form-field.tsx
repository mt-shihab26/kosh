import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { InputError } from "./input-error";
import { Label } from "@/components/ui/label";

export const FormField = ({
    id,
    label,
    error,
    action,
    hideLabel = false,
    className,
    children,
}: {
    id?: string;
    label?: string;
    error?: string;
    action?: ReactNode;
    hideLabel?: boolean;
    className?: string;
    children: ReactNode;
}) => {
    return (
        <div className={cn("grid gap-2", className)}>
            {label && (
                <div className={cn("flex items-center", hideLabel && "sr-only")}>
                    <Label htmlFor={id} id={id ? `${id}-label` : undefined}>
                        {label}
                    </Label>
                    {action && <div className="ml-auto">{action}</div>}
                </div>
            )}
            {children}
            <InputError message={error} />
        </div>
    );
};

export const borderedInputClassName =
    "border-input px-3 focus-visible:border-ring aria-invalid:border-destructive dark:aria-invalid:border-destructive/50";

export const activeFilterClassName = "border-primary/40 text-primary";
