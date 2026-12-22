import type { ReactNode } from "react";
import type { TAccount, TCategory, TFile, TRecurringTransaction } from "@/types/models";

import { formatDay, formatSchedule, formatTransactionTitle } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { TransactionAmount } from "@/components/screens/tracking/transactions/amount";
import { TransactionIcon } from "@/components/screens/tracking/transactions/icon";
import { Badge } from "@/components/ui/badge";

export const RecurringTransactionRow = ({
    recurringTransaction,
    actions,
}: {
    recurringTransaction: TRecurringTransaction & {
        account: Pick<TAccount, "id" | "name" | "currency">;
        category:
            | (Pick<TCategory, "id" | "name" | "color" | "icon"> & { logo: TFile | null })
            | null;
    };
    actions?: ReactNode;
}) => {
    const transaction = { ...recurringTransaction, transaction_id: null };
    const title = formatTransactionTitle({ ...transaction, otherAccountName: null });
    const schedule = formatSchedule(recurringTransaction.frequency, recurringTransaction.interval);
    const isEnded =
        recurringTransaction.ends_on !== null &&
        recurringTransaction.next_on > recurringTransaction.ends_on;
    const when = recurringTransaction.archived_at
        ? "Archived"
        : isEnded
          ? "Ended"
          : `${recurringTransaction.due_at ? "Due" : "Next"} ${formatDay(recurringTransaction.next_on).replace(/^(Today|Yesterday)$/, (word) => word.toLowerCase())}`;

    return (
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
            <Link
                href={route("recurring-transactions.edit", recurringTransaction.id)}
                className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
            >
                <TransactionIcon
                    transaction={transaction}
                    category={recurringTransaction.category}
                />

                <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:gap-1">
                    <div className="flex min-w-0 items-baseline justify-between gap-3">
                        <span className="truncate text-sm font-medium hover:underline sm:text-base">
                            {title}
                        </span>
                        <TransactionAmount
                            transaction={transaction}
                            currency={recurringTransaction.account.currency}
                            className="shrink-0 text-sm sm:text-base"
                        />
                    </div>
                    <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                        <span className="min-w-0 truncate">
                            {schedule} · {when} · {recurringTransaction.account.name}
                        </span>
                        {recurringTransaction.auto_create && !recurringTransaction.archived_at && (
                            <Badge variant="outline" className="shrink-0">
                                Auto
                            </Badge>
                        )}
                    </div>
                </div>
            </Link>

            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
};
