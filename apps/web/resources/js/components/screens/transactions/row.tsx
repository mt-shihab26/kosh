import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { formatShortDateTime, formatTime, formatTransactionTitle } from "@/lib/formats";
import { COLORS } from "@/lib/colors";

import { Link } from "@inertiajs/react";
import { cn } from "@/lib/utils";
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
            className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50 sm:gap-4"
        >
            <TransactionIcon transaction={transaction} category={transaction.category} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate font-medium">
                    {formatTransactionTitle({
                        ...transaction,
                        otherAccountName: other?.account.name ?? null,
                    })}
                </span>
                <span className="flex min-w-0 gap-1 text-xs whitespace-nowrap text-muted-foreground sm:text-sm">
                    <span className="truncate">
                        {isTimeOnly
                            ? formatTime(transaction.occurred_at)
                            : formatShortDateTime(transaction.occurred_at)}
                    </span>
                    <span className={cn("min-w-0 shrink-[100] truncate", !isTimeOnly && "hidden sm:inline")}>
                        · {transaction.account.name}
                        {other &&
                            (transaction.type === "income"
                                ? ` ← ${other.account.name}`
                                : ` → ${other.account.name}`)}
                    </span>
                </span>
            </div>
            <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
                {other ? (
                    <Badge
                        variant="outline"
                        className="hidden border-transfer/20 bg-transfer/10 text-transfer sm:inline-flex"
                    >
                        Transfer
                    </Badge>
                ) : (
                    transaction.category && (
                        <Badge
                            variant="outline"
                            className={cn(
                                "hidden sm:inline-flex",
                                transaction.category.color &&
                                    cn("border-transparent", COLORS[transaction.category.color].tint),
                            )}
                        >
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
