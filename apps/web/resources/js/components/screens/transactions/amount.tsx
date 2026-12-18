import type { TCurrency } from "@/types/enums";
import type { TTransaction } from "@/types/models";

import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

export const TransactionAmount = ({
    transaction,
    currency,
    className,
}: {
    transaction: Pick<TTransaction, "type" | "amount" | "transaction_id">;
    currency: TCurrency;
    className?: string;
}) => {
    const isTransfer = transaction.transaction_id !== null;
    const isIncome = transaction.type === "income";

    return (
        <span
            className={cn(
                "font-medium tabular-nums",
                !isTransfer && isIncome && "text-emerald-600 dark:text-emerald-400",
                !isTransfer && !isIncome && "text-destructive",
                className,
            )}
        >
            <Money amount={Number(transaction.amount)} currency={currency} isPositive={isIncome} />
        </span>
    );
};
