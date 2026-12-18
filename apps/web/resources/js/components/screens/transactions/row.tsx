import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { formatDateTime, formatTime, formatTransactionTitle } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { TransactionAmount } from "@/components/screens/transactions/amount";
import { TransactionIcon } from "@/components/screens/transactions/icon";
import { Badge } from "@/components/ui/badge";

export const TransactionRow = ({
    transaction,
    isTimeOnly = false,
}: {
    transaction: TTransaction & {
        account: Pick<TAccount, "id" | "name" | "currency">;
        category:
            | (Pick<TCategory, "id" | "name" | "color" | "icon"> & { logo: TFile | null })
            | null;
        transaction:
            | (Pick<TTransaction, "id" | "account_id"> & {
                  account: Pick<TAccount, "id" | "name">;
              })
            | null;
    };
    isTimeOnly?: boolean;
}) => {
    const other = transaction.transaction;

    return (
        <Link
            href={route("transactions.show", transaction.id)}
            className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
        >
            <TransactionIcon transaction={transaction} category={transaction.category} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate font-medium">
                    {formatTransactionTitle({
                        ...transaction,
                        otherAccountName: other?.account.name ?? null,
                    })}
                </span>
                <span className="truncate text-sm text-muted-foreground">
                    {isTimeOnly
                        ? formatTime(transaction.occurred_at)
                        : formatDateTime(transaction.occurred_at)}{" "}
                    · {transaction.account.name}
                    {other &&
                        (transaction.type === "income"
                            ? ` ← ${other.account.name}`
                            : ` → ${other.account.name}`)}
                </span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
                {other ? (
                    <Badge variant="secondary" className="hidden sm:inline-flex">
                        Transfer
                    </Badge>
                ) : (
                    transaction.category && (
                        <Badge variant="outline" className="hidden sm:inline-flex">
                            {transaction.category.name}
                        </Badge>
                    )
                )}
                <TransactionAmount
                    transaction={transaction}
                    currency={transaction.account.currency}
                />
            </div>
        </Link>
    );
};
