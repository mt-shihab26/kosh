import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { Link } from "@inertiajs/react";
import { formatDateTime, formatTransactionTitle } from "@/lib/formats";
import { TransactionAmount } from "@/components/screens/transactions/amount";
import { TransactionIcon } from "@/components/screens/transactions/icon";
import { Badge } from "@/components/ui/badge";

export const RecentTransactions = ({
    transactions,
}: {
    transactions: (TTransaction & {
        account: Pick<TAccount, "id" | "name" | "currency">;
        category:
                | (Pick<TCategory, "id" | "name" | "color" | "icon"> & { logo: TFile | null })
                | null;
        transaction:
            | (Pick<TTransaction, "id" | "account_id"> & {
                  account: Pick<TAccount, "id" | "name">;
              })
            | null;
    })[];
}) => {
    return (
        <div className="flex flex-col border">
            <div className="flex items-center justify-between gap-4 border-b p-4">
                <span className="text-sm font-medium">Recent transactions</span>
                <Link
                    href={route("transactions.index", { from: "", to: "" })}
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                    View all
                </Link>
            </div>

            {transactions.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                    No transactions yet
                </div>
            ) : (
                <div className="flex flex-col divide-y">
                    {transactions.map((transaction) => {
                        const other = transaction.transaction;

                        return (
                            <Link
                                key={transaction.id}
                                href={route("transactions.show", transaction.id)}
                                className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                            >
                                <TransactionIcon
                                    transaction={transaction}
                                    category={transaction.category}
                                />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <span className="truncate font-medium">
                                        {formatTransactionTitle({
                                            ...transaction,
                                            otherAccountName: other?.account.name ?? null,
                                        })}
                                    </span>
                                    <span className="truncate text-sm text-muted-foreground">
                                        {formatDateTime(transaction.occurred_at)} ·{" "}
                                        {transaction.account.name}
                                        {other &&
                                            (transaction.type === "income"
                                                ? ` ← ${other.account.name}`
                                                : ` → ${other.account.name}`)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    {other ? (
                                        <Badge variant="secondary">Transfer</Badge>
                                    ) : (
                                        transaction.category && (
                                            <Badge variant="outline">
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
                    })}
                </div>
            )}
        </div>
    );
};
