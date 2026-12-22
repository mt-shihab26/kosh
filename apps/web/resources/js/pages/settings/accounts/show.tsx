import type { ComponentProps } from "react";

import { useState } from "react";
import type { TAccount, TFile } from "@/types/models";

import { formatAccountType, formatCount } from "@/lib/formats";
import { ACCOUNT_TYPE_ICONS } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { AccountBalance } from "@/components/elements/account-balance";
import { Link, router } from "@inertiajs/react";
import {
    RiAddLine,
    RiArchiveLine,
    RiArrowLeftRightLine,
    RiDeleteBinLine,
    RiEditLine,
    RiInboxUnarchiveLine,
    RiScales3Line,
} from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { DetailList, DetailRow } from "@/components/elements/detail-list";
import { DateTime } from "@/components/elements/date-time";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { ActionsMenu } from "@/components/elements/actions-menu";
import { AdjustBalanceDialog } from "@/components/screens/settings/accounts/adjust-balance-dialog";
import { RecentTransactions } from "@/components/screens/tracking/transactions/recent";
import { MonthSwitcher } from "@/components/filters/month-switcher";
import { TotalAmounts } from "@/components/screens/settings/categories/totals";

const ShowAccount = ({
    account,
    balance,
    recentTransactions,
    totals,
    period,
}: {
    account: TAccount & { logo: TFile | null; transactions_count: number };
    balance: string;
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
    totals: ComponentProps<typeof TotalAmounts>["totals"];
    period: ComponentProps<typeof MonthSwitcher>["value"];
}) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAdjusting, setIsAdjusting] = useState(false);

    const toggleArchived = (): void => {
        router.patch(
            route("accounts.update", account.id),
            {
                name: account.name,
                color: account.color,
                icon: account.icon,
                type: account.type,
                opening_balance: account.opening_balance,
                currency: account.currency,
                description: account.description,
                archived: !account.archived_at,
            },
            { preserveScroll: true },
        );
    };
    return (
        <AppLayout
            title={account.name}
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: account.name, href: route("accounts.show", account.id) },
            ]}
        >
            <div
                className={cn(
                    "flex flex-wrap items-start justify-between gap-4 border p-4",
                    account.color ? COLORS[account.color].band : "bg-muted/50",
                )}
            >
                <div className="flex min-w-0 items-center gap-4">
                    <EntityAvatar
                        color={account.color}
                        icon={account.icon}
                        logo={account.logo?.url}
                        fallback={ACCOUNT_TYPE_ICONS[account.type]}
                        className="size-12"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="text-xl font-semibold tracking-tight break-words">
                            {account.name}
                        </h1>
                        <div className="flex items-center gap-3">
                            <Badge>{formatAccountType(account.type)}</Badge>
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
                            <Link href={route("transactions.create", { account: account.id })} />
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

                    <ActionsMenu
                        actions={[
                            ...(account.archived_at
                                ? []
                                : [
                                      {
                                          label: "Adjust balance",
                                          icon: RiScales3Line,
                                          onClick: () => setIsAdjusting(true),
                                      },
                                  ]),
                            {
                                label: account.archived_at ? "Unarchive" : "Archive",
                                icon: account.archived_at ? RiInboxUnarchiveLine : RiArchiveLine,
                                onClick: toggleArchived,
                            },
                            {
                                label: "Delete",
                                icon: RiDeleteBinLine,
                                isDestructive: true,
                                onClick: () =>
                                    account.transactions_count > 0
                                        ? setIsDeleting(true)
                                        : router.delete(route("accounts.destroy", account.id)),
                            },
                        ]}
                    />

                    <AdjustBalanceDialog
                        account={account}
                        balance={balance}
                        open={isAdjusting}
                        onOpenChange={setIsAdjusting}
                    />

                    <DeleteDialog
                        title="Delete account"
                        description={`"${account.name}" has transactions. Delete or move them first.`}
                        action="Delete account"
                        url={route("accounts.destroy", account.id)}
                        open={isDeleting}
                        onOpenChange={setIsDeleting}
                        blocked
                    />
                </div>
            </div>

            <MonthSwitcher
                value={period}
                className="sm:self-start"
                onChange={(range) =>
                    router.get(route("accounts.show", account.id), range, {
                        preserveScroll: true,
                        preserveState: true,
                        replace: true,
                    })
                }
                onClear={() =>
                    router.get(
                        route("accounts.show", account.id),
                        {},
                        { preserveScroll: true, replace: true },
                    )
                }
            />

            <DetailList>
                <DetailRow label="Current balance" valueClassName="font-medium tabular-nums">
                    <AccountBalance
                        type={account.type}
                        amount={Number(balance)}
                        currency={account.currency}
                    />
                </DetailRow>
                <DetailRow label="Money in" valueClassName="font-medium text-income tabular-nums">
                    <TotalAmounts totals={totals} type="income" currency={account.currency} />
                </DetailRow>
                <DetailRow label="Money out" valueClassName="font-medium text-expense tabular-nums">
                    <TotalAmounts totals={totals} type="expense" currency={account.currency} />
                </DetailRow>
                <DetailRow label="Transactions">
                    <Link
                        href={route("transactions.index", {
                            account_id: account.id,
                            from: "",
                            to: "",
                        })}
                        className="-my-2 inline-flex items-center gap-2 py-2 whitespace-nowrap underline-offset-4 hover:underline"
                    >
                        <RiArrowLeftRightLine className="size-4 text-muted-foreground" />
                        {formatCount(account.transactions_count, "transaction")}
                    </Link>
                </DetailRow>
                <DetailRow label="Opening balance" valueClassName="font-medium tabular-nums">
                    <AccountBalance
                        type={account.type}
                        amount={Number(account.opening_balance)}
                        currency={account.currency}
                    />
                </DetailRow>
                <DetailRow label="Currency">{account.currency}</DetailRow>
                <DetailRow label="Description">{account.description ?? "—"}</DetailRow>
                <DetailRow label="Created">
                    <DateTime value={account.created_at} />
                </DetailRow>
                {account.archived_at && (
                    <DetailRow label="Archived">
                        <DateTime value={account.archived_at} />
                    </DetailRow>
                )}
            </DetailList>

            <RecentTransactions
                transactions={recentTransactions}
                viewAllHref={route("transactions.index", {
                    account_id: account.id,
                    ...period,
                })}
            />
        </AppLayout>
    );
};

export default ShowAccount;
