import type { TColor } from "@/types/enums";

import { useId } from "react";
import { RiCheckLine, RiProhibited2Line } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { FormField } from "./form-field";

export const ColorInput = ({
    id,
    label,
    error,
    className,
    value,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    className?: string;
    value: TColor | null;
    onChange: (value: TColor | null) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const swatches: { value: TColor | null; label: string }[] = [
        { value: null, label: "None" },
        ...(Object.keys(COLORS) as TColor[]).map((color) => ({
            value: color,
            label: COLORS[color].label,
        })),
    ];

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <div
                id={inputId}
                role="radiogroup"
                aria-labelledby={label ? `${inputId}-label` : undefined}
                aria-invalid={error ? true : undefined}
                className="flex flex-wrap gap-2"
            >
                {swatches.map((swatch) => {
                    const isSelected = swatch.value === value;

                    return (
                        <button
                            key={swatch.value ?? "none"}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={swatch.label}
                            title={swatch.label}
                            onClick={() => onChange(swatch.value)}
                            className={cn(
                                "cursor-pointer",
                                "flex size-8 items-center justify-center border outline-offset-2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring",
                                swatch.value
                                    ? cn(
                                          COLORS[swatch.value].solid,
                                          "border-transparent text-white",
                                      )
                                    : "bg-background text-muted-foreground",
                                isSelected && "outline-2 outline-foreground",
                            )}
                        >
                            {isSelected && swatch.value ? (
                                <RiCheckLine className="size-4" />
                            ) : (
                                !swatch.value && <RiProhibited2Line className="size-4" />
                            )}
                        </button>
                    );
                })}
            </div>
        </FormField>
    );
};
