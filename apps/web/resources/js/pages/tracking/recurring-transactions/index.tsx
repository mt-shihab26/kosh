import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiRepeatLine } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EmptyState } from "@/components/elements/empty-state";
import { PageHeader } from "@/components/elements/page-header";
import { RecurringTransactionRow } from "@/components/screens/tracking/recurring-transactions/row";
import { Button } from "@/components/ui/button";

const RecurringTransactions = ({
    recurringTransactions,
}: {
    recurringTransactions: ComponentProps<typeof RecurringTransactionRow>["recurringTransaction"][];
}) => {
    return (
        <AppLayout
            title="Recurring transactions"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Recurring", href: route("recurring-transactions.index") },
            ]}
        >
            <PageHeader
                title="Recurring transactions"
                count={recurringTransactions.length}
                description="Rent, salary and subscriptions that come around on a schedule"
                actions={
                    <Button
                        className="cursor-pointer max-sm:w-10 max-sm:px-0"
                        nativeButton={false}
                        aria-label="New recurring transaction"
                        render={<Link href={route("recurring-transactions.create")} />}
                    >
                        <RiAddLine className="size-4" />
                        <span className="hidden sm:inline">New recurring transaction</span>
                    </Button>
                }
            />

            {recurringTransactions.length === 0 ? (
                <EmptyState
                    icon={RiRepeatLine}
                    title="No recurring transactions yet"
                    description="Add rent, salary or a subscription once, and confirm it each time it's due"
                    action={{
                        label: "New recurring transaction",
                        href: route("recurring-transactions.create"),
                        icon: RiAddLine,
                    }}
                />
            ) : (
                <div className="-mx-4 flex flex-col divide-y border-y sm:mx-0 sm:border">
                    {recurringTransactions.map((recurringTransaction) => (
                        <RecurringTransactionRow
                            key={recurringTransaction.id}
                            recurringTransaction={recurringTransaction}
                        />
                    ))}
                </div>
            )}
        </AppLayout>
    );
};

export default RecurringTransactions;
