import type { TCurrency } from "@/types/enums";

import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";
import { formatCurrency, formatCurrencySymbol, formatSignedCurrency } from "@/lib/formats";

/**
 * An amount of money, such as "৳12,450.00", or with a sign when isPositive is given, such as "+৳500.00".
 * When amounts are hidden it shows "৳••••" instead, keeping the sign.
 */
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
