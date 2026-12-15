import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { useForm } from "@inertiajs/react";
import { formatDateTime, formatPath, formatTransactionTitle } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { FileList } from "@/components/elements/file-list";
import { TransactionAmount } from "@/components/screens/transactions/amount";
import { TransactionIcon } from "@/components/screens/transactions/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const ShowTransaction = ({
    transaction,
    categoryAncestors,
}: {
    transaction: TTransaction & {
        account: TAccount;
        category: (TCategory & { logo: TFile | null }) | null;
        files: TFile[];
        transaction: (TTransaction & { account: TAccount; files: TFile[] }) | null;
    };
    categoryAncestors: Pick<TCategory, "id" | "name">[];
}) => {
    const { delete: destroy, processing } = useForm({});

    const deleteTransaction = (): void => {
        destroy(route("transactions.destroy", transaction.id));
    };

    const other = transaction.transaction;
    const attachments = [...transaction.files, ...(other?.files ?? [])];
    const isIncome = transaction.type === "income";
    const fromAccount = other && isIncome ? other.account : transaction.account;
    const toAccount = other && isIncome ? transaction.account : other?.account;
    const title = formatTransactionTitle({
        ...transaction,
        description: null,
        otherAccountName: other?.account.name ?? null,
    });

    return (
        <AppLayout
            title={title}
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title, href: route("transactions.show", transaction.id) },
            ]}
        >
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <TransactionIcon
                            transaction={transaction}
                            category={transaction.category}
                            className="size-12"
                        />
                        <div className="flex flex-col gap-1">
                            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
                            <div className="flex items-center gap-3">
                                {other ? (
                                    <Badge variant="secondary">Transfer</Badge>
                                ) : (
                                    <Badge>{isIncome ? "Income" : "Expense"}</Badge>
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
                            render={<Link href={route("transactions.edit", transaction.id)} />}
                        >
                            <RiEditLine className="size-4" />
                            Edit
                        </Button>

                        <Dialog>
                            <DialogTrigger
                                render={<Button className="cursor-pointer" variant="destructive" />}
                            >
                                <RiDeleteBinLine className="size-4" />
                                Delete
                            </DialogTrigger>
                            <DialogContent>
                                <DialogTitle>Delete transaction</DialogTitle>
                                <DialogDescription>
                                    {other
                                        ? "This deletes both sides of the transfer. This cannot be undone."
                                        : "Are you sure you want to delete this transaction? This cannot be undone."}
                                </DialogDescription>
                                <DialogFooter className="gap-2">
                                    <DialogClose
                                        render={
                                            <Button
                                                className="cursor-pointer"
                                                variant="secondary"
                                            />
                                        }
                                    >
                                        Cancel
                                    </DialogClose>
                                    <Button
                                        className="cursor-pointer"
                                        variant="destructive"
                                        onClick={deleteTransaction}
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        Delete transaction
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <dl className="grid gap-4 border p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Date & time</dt>
                        <dd>{formatDateTime(transaction.occurred_at)}</dd>
                    </div>
                    {other ? (
                        <>
                            <div className="flex flex-col gap-1">
                                <dt className="text-sm text-muted-foreground">From account</dt>
                                <dd>
                                    <Link
                                        href={route("accounts.show", fromAccount.id)}
                                        className="underline-offset-4 hover:underline"
                                    >
                                        {fromAccount.name}
                                    </Link>
                                </dd>
                            </div>
                            {toAccount && (
                                <div className="flex flex-col gap-1">
                                    <dt className="text-sm text-muted-foreground">To account</dt>
                                    <dd>
                                        <Link
                                            href={route("accounts.show", toAccount.id)}
                                            className="underline-offset-4 hover:underline"
                                        >
                                            {toAccount.name}
                                        </Link>
                                    </dd>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col gap-1">
                                <dt className="text-sm text-muted-foreground">Account</dt>
                                <dd>
                                    <Link
                                        href={route("accounts.show", transaction.account.id)}
                                        className="underline-offset-4 hover:underline"
                                    >
                                        {transaction.account.name}
                                    </Link>
                                </dd>
                            </div>
                            <div className="flex flex-col gap-1">
                                <dt className="text-sm text-muted-foreground">Category</dt>
                                <dd>
                                    {transaction.category ? (
                                        <Link
                                            href={route("categories.show", transaction.category.id)}
                                            className="underline-offset-4 hover:underline"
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
                                </dd>
                            </div>
                        </>
                    )}
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Description</dt>
                        <dd>{transaction.description ?? "—"}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Recorded</dt>
                        <dd>{formatDateTime(transaction.created_at)}</dd>
                    </div>
                </dl>

                {attachments.length > 0 && (
                    <div className="flex flex-col gap-3">
                        <h2 className="font-medium">
                            Attachments{" "}
                            <span className="text-muted-foreground">({attachments.length})</span>
                        </h2>
                        <FileList files={attachments} />
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default ShowTransaction;
