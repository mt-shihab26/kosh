import type { ComponentProps } from "react";

import { useEffect } from "react";
import { rememberQuery } from "@/lib/remembered-query";

import { formatDateInput } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    RiAddLine,
    RiArrowLeftRightLine,
    RiAttachment2,
    RiFileDownloadLine,
    RiFileUploadLine,
    RiMore2Line,
    RiRepeatLine,
} from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { Filters } from "@/components/screens/tracking/transactions/filters";
import { TransactionRow } from "@/components/screens/tracking/transactions/row";
import { DayHeader } from "@/components/screens/tracking/transactions/day-header";
import { EmptyState } from "@/components/elements/empty-state";
import { PageHeader } from "@/components/elements/page-header";
import { PageLinks } from "@/components/elements/page-links";
import { Button } from "@/components/ui/button";

type TRow = ComponentProps<typeof TransactionRow>["transaction"];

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
    tags,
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
    tags: ComponentProps<typeof Filters>["tags"];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered = (Object.keys(defaults) as (keyof typeof defaults)[]).some(
        (key) => key !== "sort" && filters[key] !== defaults[key],
    );

    useEffect(() => {
        rememberQuery();
    }, [filters]);

    return (
        <AppLayout
            title="Transactions"
            breadcrumbs={[{ title: "Transactions", href: route("transactions.index") }]}
        >
            <PageHeader
                title="Transactions"
                count={transactions.total}
                description="Income, expenses and transfers between your accounts"
                actions={
                    <>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        className="w-10 cursor-pointer px-0"
                                        variant="outline"
                                        aria-label="More actions"
                                    />
                                }
                            >
                                <RiMore2Line className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-48" align="end">
                                <DropdownMenuItem
                                    render={
                                        <Link
                                            className="cursor-pointer"
                                            href={route("recurring-transactions.index")}
                                        />
                                    }
                                >
                                    <RiRepeatLine className="size-4" />
                                    Recurring
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    render={
                                        <Link
                                            className="cursor-pointer"
                                            href={route("attachments.index")}
                                        />
                                    }
                                >
                                    <RiAttachment2 className="size-4" />
                                    Attachments
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    render={
                                        <Link
                                            className="cursor-pointer"
                                            href={route("imports.index")}
                                        />
                                    }
                                >
                                    <RiFileUploadLine className="size-4" />
                                    Import
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    render={
                                        <Link
                                            className="cursor-pointer"
                                            href={route("exports.index")}
                                        />
                                    }
                                >
                                    <RiFileDownloadLine className="size-4" />
                                    Export
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button
                            className="cursor-pointer max-sm:w-10 max-sm:px-0"
                            nativeButton={false}
                            aria-label="New transaction"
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
                            <span className="hidden sm:inline">New transaction</span>
                        </Button>
                    </>
                }
            />

            <Filters
                filters={filters}
                defaults={defaults}
                types={types}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {transactions.data.length === 0 ? (
                <EmptyState
                    icon={RiArrowLeftRightLine}
                    title={
                        isFiltered
                            ? "No transactions match your filters"
                            : "No transactions this month"
                    }
                    description={
                        isFiltered
                            ? "Try a different search or clear the filters"
                            : "Record this month's income, expenses and transfers, or pick another date range"
                    }
                    action={
                        isFiltered
                            ? { label: "Clear filters", href: route("transactions.index") }
                            : {
                                  label: "Import a CSV",
                                  href: route("imports.index"),
                                  icon: RiFileUploadLine,
                              }
                    }
                />
            ) : days ? (
                <div className="-mx-4 flex flex-col gap-3 sm:mx-0 sm:gap-4">
                    {groupByDay(transactions.data).map(([date, dayTransactions]) => (
                        <div key={date} className="flex flex-col divide-y border-y sm:border">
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
                <div className="-mx-4 flex flex-col divide-y border-y sm:mx-0 sm:border">
                    {transactions.data.map((transaction) => (
                        <TransactionRow key={transaction.id} transaction={transaction} />
                    ))}
                </div>
            )}

            {transactions.last_page > 1 && <PageLinks paginator={transactions} />}
        </AppLayout>
    );
};

export default Transactions;
