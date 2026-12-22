import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { formatShortDateTime, formatTime, formatTransactionTitle } from "@/lib/formats";
import { COLORS } from "@/lib/colors";

import { Link } from "@inertiajs/react";
import { cn } from "@/lib/utils";
import { TransactionAmount } from "@/components/screens/tracking/transactions/amount";
import { TransactionIcon } from "@/components/screens/tracking/transactions/icon";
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
        splits_count?: number;
    };
    isTimeOnly?: boolean;
}) => {
    const other = transaction.transaction;
    const category = transaction.category;
    const title = formatTransactionTitle({
        ...transaction,
        otherAccountName: other?.account.name ?? null,
    });
    const when = isTimeOnly
        ? formatTime(transaction.occurred_at)
        : formatShortDateTime(transaction.occurred_at);
    const accounts = other
        ? `${transaction.account.name} ${transaction.type === "income" ? "←" : "→"} ${other.account.name}`
        : transaction.account.name;
    const splitsCount = transaction.splits_count ?? 0;
    const label = other
        ? "Transfer"
        : splitsCount > 0
          ? transaction.description
              ? "Split"
              : null
          : category && category.name !== title
            ? category.name
            : null;

    return (
        <Link
            href={route("transactions.show", transaction.id)}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 active:bg-muted/70 sm:gap-4 sm:p-4"
        >
            <TransactionIcon transaction={transaction} category={category} />

            <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:gap-1">
                <div className="flex min-w-0 items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium sm:text-base">{title}</span>
                    <TransactionAmount
                        transaction={transaction}
                        currency={transaction.account.currency}
                        className="shrink-0 text-sm sm:hidden"
                    />
                </div>

                <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground sm:hidden">
                    <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                        {label && (
                            <>
                                <span
                                    aria-hidden
                                    className={cn(
                                        "size-1.5 shrink-0",
                                        other
                                            ? "bg-transfer"
                                            : category?.color
                                              ? COLORS[category.color].solid
                                              : "bg-muted-foreground/50",
                                    )}
                                />
                                <span className="min-w-0 shrink-[100] truncate">{label}</span>
                                <span aria-hidden className="shrink-0">
                                    ·
                                </span>
                            </>
                        )}
                        <span className="min-w-0 truncate">{when}</span>
                    </span>
                    <span className="max-w-[40%] min-w-0 truncate">{accounts}</span>
                </div>

                <span className="hidden min-w-0 truncate text-sm text-muted-foreground sm:block">
                    {when} · {accounts}
                </span>
            </div>

            <div className="hidden shrink-0 items-center gap-3 whitespace-nowrap sm:flex">
                {other ? (
                    <Badge
                        variant="outline"
                        className="border-transfer/20 bg-transfer/10 text-transfer"
                    >
                        Transfer
                    </Badge>
                ) : splitsCount > 0 ? (
                    <Badge variant="outline">Split</Badge>
                ) : (
                    category && (
                        <Badge
                            variant="outline"
                            className={cn(
                                category.color &&
                                    cn("border-transparent", COLORS[category.color].tint),
                            )}
                        >
                            {category.name}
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
