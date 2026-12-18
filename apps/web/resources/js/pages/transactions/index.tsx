import type { ComponentProps } from "react";

import { formatDateInput } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiArrowLeftRightLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { Filters } from "@/components/screens/transactions/filters";
import { TransactionRow } from "@/components/screens/transactions/row";
import { DayHeader } from "@/components/screens/transactions/day-header";
import { EmptyState } from "@/components/elements/empty-state";
import { PageLinks } from "@/components/elements/page-links";
import { Button } from "@/components/ui/button";

type TRow = ComponentProps<typeof TransactionRow>["transaction"];

/**
 * Group transactions by their local "YYYY-MM-DD" day, keeping their order.
 */
const groupByDay = (transactions: TRow[]): [string, TRow[]][] => {
    const groups = new Map<string, TRow[]>();

    for (const transaction of transactions) {
        const date = formatDateInput(transaction.occurred_at);
        groups.set(date, [...(groups.get(date) ?? []), transaction]);
    }

    return [...groups.entries()];
};

const Transactions = ({
    transactions,
    days,
    types,
    accounts,
    categories,
    defaults,
    filters,
}: {
    transactions: ComponentProps<typeof PageLinks>["paginator"] & {
        data: TRow[];
        last_page: number;
    };
    days: Record<string, ComponentProps<typeof DayHeader>["totals"]> | null;
    types: ComponentProps<typeof Filters>["types"];
    accounts: ComponentProps<typeof Filters>["accounts"];
    categories: ComponentProps<typeof Filters>["categories"];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered = (Object.keys(defaults) as (keyof typeof defaults)[]).some(
        (key) => key !== "sort" && filters[key] !== defaults[key],
    );

    return (
        <AppLayout
            title="Transactions"
            breadcrumbs={[{ title: "Transactions", href: route("transactions.index") }]}
        >
            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Transactions{" "}
                            <span className="text-muted-foreground">({transactions.total})</span>
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Income, expenses and transfers between your accounts
                        </p>
                    </div>
                    <Button
                        className="cursor-pointer"
                        nativeButton={false}
                        render={
                            <Link
                                href={route(
                                    "transactions.create",
                                    filters.account_id ? { account: filters.account_id } : {},
                                )}
                            />
                        }
                    >
                        <RiAddLine className="size-4" />
                        New transaction
                    </Button>
                </div>

                <Filters
                    filters={filters}
                    defaults={defaults}
                    types={types}
                    accounts={accounts}
                    categories={categories}
                />

                {transactions.data.length === 0 ? (
                    <EmptyState
                        icon={RiArrowLeftRightLine}
                        title={
                            isFiltered ? "No transactions match your filters" : "No transactions today"
                        }
                        description={
                            isFiltered
                                ? "Try a different search or clear the filters"
                                : "Record today's income, expenses and transfers, or pick another date range"
                        }
                    />
                ) : days ? (
                    <div className="flex flex-col gap-4">
                        {groupByDay(transactions.data).map(([date, dayTransactions]) => (
                            <div key={date} className="flex flex-col divide-y border">
                                <DayHeader date={date} totals={days[date] ?? {}} />
                                {dayTransactions.map((transaction) => (
                                    <TransactionRow
                                        key={transaction.id}
                                        transaction={transaction}
                                        isTimeOnly
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col divide-y border">
                        {transactions.data.map((transaction) => (
                            <TransactionRow key={transaction.id} transaction={transaction} />
                        ))}
                    </div>
                )}

                {transactions.last_page > 1 && <PageLinks paginator={transactions} />}
            </div>
        </AppLayout>
    );
};

export default Transactions;
