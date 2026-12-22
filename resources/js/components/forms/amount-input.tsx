import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";

import { formatCurrencySymbol } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { NumberInput } from "./number-input";

export const AmountInput = ({
    currency,
    sign,
    ...props
}: Omit<ComponentProps<typeof NumberInput>, "decimalScale" | "prefix" | "max"> & {
    currency: TCurrency;
    sign?: "+" | "-";
}) => {
    return (
        <NumberInput
            decimalScale={2}
            prefix={
                <span
                    className={cn(
                        "tabular-nums",
                        sign === "+" && "text-income",
                        sign === "-" && "text-expense",
                    )}
                >
                    {sign === "-" ? "−" : sign}
                    {formatCurrencySymbol(currency)}
                </span>
            }
            max={9999999999999.99}
            {...props}
        />
    );
};
