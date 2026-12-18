import type { TCurrency } from "@/types/enums";

import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";
import { formatCurrency, formatCurrencySymbol, formatSignedCurrency } from "@/lib/formats";

export const Money = ({
    amount,
    currency,
    isPositive,
}: {
    amount: number;
    currency?: TCurrency;
    isPositive?: boolean;
}) => {
    const { isHidden } = useHiddenAmounts();

    if (isHidden) {
        const sign = isPositive === undefined ? "" : isPositive ? "+" : "−";

        return (
            <>
                {sign}
                {formatCurrencySymbol(currency)}••••
            </>
        );
    }

    return (
        <>
            {isPositive === undefined
                ? formatCurrency(amount, currency)
                : formatSignedCurrency(amount, isPositive, currency)}
        </>
    );
};
