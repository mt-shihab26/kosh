import type {
    TAccount,
    TCategory,
    TFile,
    TRecurringTransaction,
    TTag,
    TTransaction,
} from "@/types/models";

import { formatNumber, formatPath, formatTransactionTitle } from "@/lib/formats";

import { Link, router } from "@inertiajs/react";
import { RiDeleteBinLine, RiEditLine, RiRepeatLine, RiRepeat2Line } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { FileList } from "@/components/elements/file-list";
import { Money } from "@/components/elements/money";
import { TagBadge } from "@/components/elements/tag-badge";
import { TransactionAmount } from "@/components/screens/tracking/transactions/amount";
import { TransactionIcon } from "@/components/screens/tracking/transactions/icon";
import { DetailList, DetailRow } from "@/components/elements/detail-list";
import { DateTime } from "@/components/elements/date-time";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActionsMenu } from "@/components/elements/actions-menu";

const ShowTransaction = ({
    transaction,
    categoryAncestors,
}: {
    transaction: TTransaction & {
        account: TAccount;
        category: (TCategory & { logo: TFile | null }) | null;
        files: TFile[];
        tags: Pick<TTag, "id" | "name" | "color">[];
        splits: { id: string; amount: string; category: Pick<TCategory, "id" | "name"> | null }[];
        transaction: (TTransaction & { account: TAccount; files: TFile[] }) | null;
        recurring_transaction: Pick<TRecurringTransaction, "id" | "description"> | null;
    };
    categoryAncestors: Pick<TCategory, "id" | "name">[];
}) => {
    const other = transaction.transaction;
    const attachments = [...transaction.files, ...(other?.files ?? [])];
    const isIncome = transaction.type === "income";
    const fromAccount = other && isIncome ? other.account : transaction.account;
    const toAccount = other && isIncome ? transaction.account : other?.account;
    const outgoing = other && isIncome ? other : transaction;
    const incoming = other && isIncome ? transaction : (other ?? transaction);
    const title = formatTransactionTitle({
        ...transaction,
        description: null,
        otherAccountName: other?.account.name ?? null,
        splits_count: transaction.splits.length,
    });

    return (
        <AppLayout
            title={title}
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title, href: route("transactions.show", transaction.id) },
            ]}
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                    <TransactionIcon
                        transaction={transaction}
                        category={transaction.category}
                        className="size-12"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="text-xl font-semibold tracking-tight break-words">
                            {title}
                        </h1>
                        <div className="flex items-center gap-3">
                            {other ? (
                                <Badge
                                    variant="outline"
                                    className="border-transfer/20 bg-transfer/10 text-transfer"
                                >
                                    Transfer
                                </Badge>
                            ) : (
                                <Badge
                                    variant="outline"
                                    className={
                                        isIncome
                                            ? "border-income/20 bg-income/10 text-income"
                                            : "border-expense/20 bg-expense/10 text-expense"
                                    }
                                >
                                    {isIncome ? "Income" : "Expense"}
                                </Badge>
                            )}
                            <TransactionAmount
                                transaction={transaction}
                                currency={transaction.account.currency}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        className="cursor-pointer"
                        variant="outline"
                        nativeButton={false}
                        aria-label="Edit"
                        render={<Link href={route("transactions.edit", transaction.id)} />}
                    >
                        <RiEditLine className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                    </Button>

                    <ActionsMenu
                        actions={[
                            {
                                label: "Repeat",
                                icon: RiRepeatLine,
                                href: route("transactions.create", { from: transaction.id }),
                            },
                            ...(other
                                ? []
                                : [
                                      {
                                          label: "Make recurring",
                                          icon: RiRepeat2Line,
                                          href: route("recurring-transactions.create", {
                                              from: transaction.id,
                                          }),
                                      },
                                  ]),
                            {
                                label: "Delete",
                                icon: RiDeleteBinLine,
                                isDestructive: true,
                                onClick: () =>
                                    router.delete(route("transactions.destroy", transaction.id)),
                            },
                        ]}
                    />
                </div>
            </div>

            <DetailList>
                <DetailRow label="Date & time">
                    <DateTime value={transaction.occurred_at} />
                </DetailRow>
                {other ? (
                    <>
                        <DetailRow label="From account">
                            <Link
                                href={route("accounts.show", fromAccount.id)}
                                className="-my-2 inline-block py-2 underline-offset-4 hover:underline"
                            >
                                {fromAccount.name}
                            </Link>
                        </DetailRow>
                        {toAccount && (
                            <DetailRow label="To account">
                                <Link
                                    href={route("accounts.show", toAccount.id)}
                                    className="-my-2 inline-block py-2 underline-offset-4 hover:underline"
                                >
                                    {toAccount.name}
                                </Link>
                            </DetailRow>
                        )}
                        {other && other.account.currency !== transaction.account.currency && (
                            <>
                                <DetailRow label="Sent" valueClassName="font-medium tabular-nums">
                                    <Money
                                        amount={Number(outgoing.amount)}
                                        currency={outgoing.account.currency}
                                    />
                                </DetailRow>
                                <DetailRow
                                    label="Received"
                                    valueClassName="font-medium tabular-nums"
                                >
                                    <Money
                                        amount={Number(incoming.amount)}
                                        currency={incoming.account.currency}
                                    />
                                </DetailRow>
                                <DetailRow label="Rate" valueClassName="tabular-nums">
                                    1 {outgoing.account.currency} ={" "}
                                    {formatNumber(
                                        Number(incoming.amount) / Number(outgoing.amount),
                                        4,
                                    )}{" "}
                                    {incoming.account.currency}
                                </DetailRow>
                            </>
                        )}
                    </>
                ) : (
                    <>
                        <DetailRow label="Account">
                            <Link
                                href={route("accounts.show", transaction.account.id)}
                                className="-my-2 inline-block py-2 underline-offset-4 hover:underline"
                            >
                                {transaction.account.name}
                            </Link>
                        </DetailRow>
                        {transaction.splits.length > 0 ? (
                            <DetailRow label="Split">
                                <ul className="flex flex-col items-end gap-1">
                                    {transaction.splits.map((split) => (
                                        <li key={split.id} className="flex items-baseline gap-2">
                                            {split.category ? (
                                                <Link
                                                    href={route(
                                                        "categories.show",
                                                        split.category.id,
                                                    )}
                                                    className="underline-offset-4 hover:underline"
                                                >
                                                    {split.category.name}
                                                </Link>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    No category
                                                </span>
                                            )}
                                            <span className="font-medium tabular-nums">
                                                <Money
                                                    amount={Number(split.amount)}
                                                    currency={transaction.account.currency}
                                                />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </DetailRow>
                        ) : (
                            <DetailRow label="Category">
                                {transaction.category ? (
                                    <Link
                                        href={route("categories.show", transaction.category.id)}
                                        className="-my-2 inline-block py-2 underline-offset-4 hover:underline"
                                    >
                                        {formatPath([
                                            ...categoryAncestors
                                                .toReversed()
                                                .map((ancestor) => ancestor.name),
                                            transaction.category.name,
                                        ])}
                                    </Link>
                                ) : (
                                    "—"
                                )}
                            </DetailRow>
                        )}
                    </>
                )}
                <DetailRow label="Description">{transaction.description ?? "—"}</DetailRow>
                <DetailRow label="Tags">
                    {transaction.tags.length === 0 ? (
                        "—"
                    ) : (
                        <span className="flex flex-wrap justify-end gap-1.5">
                            {transaction.tags.map((tag) => (
                                <Link
                                    key={tag.id}
                                    href={route("tags.show", tag.id)}
                                    className="transition-opacity hover:opacity-80"
                                >
                                    <TagBadge name={tag.name} color={tag.color} />
                                </Link>
                            ))}
                        </span>
                    )}
                </DetailRow>
                {transaction.recurring_transaction && (
                    <DetailRow label="Recurring">
                        <Link
                            href={route(
                                "recurring-transactions.edit",
                                transaction.recurring_transaction.id,
                            )}
                            className="-my-2 inline-block py-2 underline-offset-4 hover:underline"
                        >
                            {transaction.recurring_transaction.description ?? "View schedule"}
                        </Link>
                    </DetailRow>
                )}
                <DetailRow label="Recorded">
                    <DateTime value={transaction.created_at} />
                </DetailRow>
            </DetailList>

            {attachments.length > 0 && (
                <div className="flex flex-col gap-3">
                    <h2 className="font-medium">
                        Attachments{" "}
                        <span className="text-muted-foreground">({attachments.length})</span>
                    </h2>
                    <FileList files={attachments} />
                </div>
            )}
        </AppLayout>
    );
};

export default ShowTransaction;
