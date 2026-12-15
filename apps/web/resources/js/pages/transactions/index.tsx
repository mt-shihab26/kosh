import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiArrowLeftRightLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { Filters } from "@/components/screens/transactions/filters";
import { TransactionRow } from "@/components/screens/transactions/row";
import { EmptyState } from "@/components/elements/empty-state";
import { Button } from "@/components/ui/button";

const Transactions = ({
    transactions,
    types,
    accounts,
    categories,
    defaults,
    filters,
}: {
    transactions: {
        data: ComponentProps<typeof TransactionRow>["transaction"][];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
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
                ) : (
                    <div className="flex flex-col divide-y border">
                        {transactions.data.map((transaction) => (
                            <TransactionRow key={transaction.id} transaction={transaction} />
                        ))}
                    </div>
                )}

                {transactions.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <p className="text-sm text-muted-foreground">
                            Showing {transactions.from}–{transactions.to} of {transactions.total}
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                className="cursor-pointer"
                                variant="outline"
                                disabled={!transactions.prev_page_url}
                                nativeButton={false}
                                render={
                                    transactions.prev_page_url ? (
                                        <Link href={transactions.prev_page_url} preserveScroll />
                                    ) : (
                                        <span />
                                    )
                                }
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                Page {transactions.current_page} of {transactions.last_page}
                            </span>
                            <Button
                                className="cursor-pointer"
                                variant="outline"
                                disabled={!transactions.next_page_url}
                                nativeButton={false}
                                render={
                                    transactions.next_page_url ? (
                                        <Link href={transactions.next_page_url} preserveScroll />
                                    ) : (
                                        <span />
                                    )
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default Transactions;
