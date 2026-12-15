import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import type { TAccount, TFile } from "@/types/models";

import { useForm } from "@inertiajs/react";
import { formatCount, formatCurrency, formatDateTime } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import {
    RiAddLine,
    RiArrowLeftRightLine,
    RiDeleteBinLine,
    RiEditLine,
} from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const ShowAccount = ({
    account,
    balance,
}: {
    account: TAccount & { logo: TFile | null; transactions_count: number };
    balance: number;
}) => {
    const { delete: destroy, processing } = useForm({});

    const deleteAccount = (): void => {
        destroy(route("accounts.destroy", account.id));
    };

    return (
        <AppLayout
            title={account.name}
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: account.name, href: route("accounts.show", account.id) },
            ]}
        >
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <EntityAvatar
                            color={account.color}
                            icon={account.icon}
                            logo={account.logo?.url}
                            fallback="wallet"
                            className="size-12"
                        />
                        <div className="flex flex-col gap-1">
                            <h1 className="text-xl font-semibold tracking-tight">{account.name}</h1>
                            <div className="flex items-center gap-3">
                                <Badge>{account.type}</Badge>
                                {account.archived_at && <Badge variant="secondary">Archived</Badge>}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            className="cursor-pointer"
                            variant="outline"
                            nativeButton={false}
                            render={
                                <Link
                                    href={route("transactions.create", { account: account.id })}
                                />
                            }
                        >
                            <RiAddLine className="size-4" />
                            Add transaction
                        </Button>

                        <Button
                            className="cursor-pointer"
                            variant="outline"
                            nativeButton={false}
                            render={<Link href={route("accounts.edit", account.id)} />}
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
                                <DialogTitle>Delete account</DialogTitle>
                                <DialogDescription>
                                    {account.transactions_count > 0
                                        ? `"${account.name}" has transactions. Delete or move them first.`
                                        : `Are you sure you want to delete "${account.name}"? This cannot be undone.`}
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
                                        onClick={deleteAccount}
                                        disabled={processing || account.transactions_count > 0}
                                    >
                                        {processing && <Spinner />}
                                        Delete account
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <dl className="grid gap-4 border p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Current balance</dt>
                        <dd className="font-medium tabular-nums">
                            {formatCurrency(balance, account.currency)}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Transactions</dt>
                        <dd>
                            <Link
                                href={route("transactions.index", {
                                    account_id: account.id,
                                    from: "",
                                    to: "",
                                })}
                                className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
                            >
                                <RiArrowLeftRightLine className="size-4 text-muted-foreground" />
                                {formatCount(account.transactions_count, "transaction")}
                            </Link>
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Opening balance</dt>
                        <dd className="font-medium tabular-nums">
                            {formatCurrency(Number(account.opening_balance), account.currency)}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Currency</dt>
                        <dd>{account.currency}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Description</dt>
                        <dd>{account.description ?? "—"}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Created</dt>
                        <dd>{formatDateTime(account.created_at)}</dd>
                    </div>
                    {account.archived_at && (
                        <div className="flex flex-col gap-1">
                            <dt className="text-sm text-muted-foreground">Archived</dt>
                            <dd>{formatDateTime(account.archived_at)}</dd>
                        </div>
                    )}
                </dl>
            </div>
        </AppLayout>
    );
};

export default ShowAccount;
