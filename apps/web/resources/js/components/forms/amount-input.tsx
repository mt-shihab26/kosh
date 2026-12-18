import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";

import { formatCurrencySymbol } from "@/lib/formats";

import { NumberInput } from "./number-input";

export const AmountInput = ({
    currency,
    ...props
}: Omit<ComponentProps<typeof NumberInput>, "decimalScale" | "prefix" | "max"> & {
    currency: TCurrency;
}) => {
    return (
        <NumberInput
            decimalScale={2}
            prefix={formatCurrencySymbol(currency)}
            max={9999999999999.99}
            {...props}
        />
    );
};
