import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { TransactionRow } from "@/components/screens/tracking/transactions/row";

export const RecentTransactions = ({
    transactions,
    viewAllHref,
}: {
    transactions: ComponentProps<typeof TransactionRow>["transaction"][];
    viewAllHref: string;
}) => {
    return (
        <div className="flex flex-col border">
            <div className="flex items-center justify-between gap-4 border-b p-4">
                <span className="truncate text-sm font-medium">Recent transactions</span>
                <Link
                    href={viewAllHref}
                    className="-my-2 shrink-0 py-2 text-sm whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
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
                    {transactions.map((transaction) => (
                        <TransactionRow key={transaction.id} transaction={transaction} />
                    ))}
                </div>
            )}
        </div>
    );
};
