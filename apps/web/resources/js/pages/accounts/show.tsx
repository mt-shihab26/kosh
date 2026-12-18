import type { ComponentProps } from "react";
import type { TAccount, TFile } from "@/types/models";

import { formatCount, formatDateTime } from "@/lib/formats";

import { Money } from "@/components/elements/money";
import { Link } from "@inertiajs/react";
import { RiAddLine, RiArrowLeftRightLine, RiEditLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { RecentTransactions } from "@/components/screens/transactions/recent";

const ShowAccount = ({
    account,
    balance,
    recentTransactions,
}: {
    account: TAccount & { logo: TFile | null; transactions_count: number };
    balance: number;
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
}) => {
    return (
        <AppLayout
            title={account.name}
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: account.name, href: route("accounts.show", account.id) },
            ]}
        >
            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                        <EntityAvatar
                            color={account.color}
                            icon={account.icon}
                            logo={account.logo?.url}
                            fallback="wallet"
                            className="size-12"
                        />
                        <div className="flex min-w-0 flex-col gap-1">
                            <h1 className="text-xl font-semibold tracking-tight break-words">
                                {account.name}
                            </h1>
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
                            aria-label="Add transaction"
                            render={
                                <Link
                                    href={route("transactions.create", { account: account.id })}
                                />
                            }
                        >
                            <RiAddLine className="size-4" />
                            <span className="hidden sm:inline">Add transaction</span>
                        </Button>

                        <Button
                            className="cursor-pointer"
                            variant="outline"
                            nativeButton={false}
                            aria-label="Edit"
                            render={<Link href={route("accounts.edit", account.id)} />}
                        >
                            <RiEditLine className="size-4" />
                            <span className="hidden sm:inline">Edit</span>
                        </Button>

                        <DeleteDialog
                            title="Delete account"
                            description={
                                account.transactions_count > 0
                                    ? `"${account.name}" has transactions. Delete or move them first.`
                                    : `Are you sure you want to delete "${account.name}"? This cannot be undone.`
                            }
                            action="Delete account"
                            url={route("accounts.destroy", account.id)}
                            blocked={account.transactions_count > 0}
                        />
                    </div>
                </div>

                <dl className="grid gap-4 border p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Current balance</dt>
                        <dd className="font-medium tabular-nums">
                            <Money amount={balance} currency={account.currency} />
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
                            <Money
                                amount={Number(account.opening_balance)}
                                currency={account.currency}
                            />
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

                <RecentTransactions
                    transactions={recentTransactions}
                    viewAllHref={route("transactions.index", {
                        account_id: account.id,
                        from: "",
                        to: "",
                    })}
                />
            </div>
        </AppLayout>
    );
};

export default ShowAccount;
