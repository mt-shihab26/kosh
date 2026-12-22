import type { TAccount, TFile } from "@/types/models";
import type { TAccountTypeOption } from "@/types/options";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import { ACCOUNT_TYPE_ICONS } from "@/lib/icons";
import { formatAccountType } from "@/lib/formats";
import { COLORS } from "@/lib/colors";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiWallet3Line } from "@remixicon/react";
import { AccountBalance } from "@/components/elements/account-balance";
import { AppLayout } from "@/components/layouts/app-layout";
import { Filters } from "@/components/screens/settings/accounts/filters";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { EmptyState } from "@/components/elements/empty-state";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { TotalBalance } from "@/components/elements/total-balance";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const Accounts = ({
    accounts,
    balances,
    combined,
    accountBalances,
    types,
    defaults,
    filters,
}: {
    accounts: (TAccount & { logo: TFile | null })[];
    balances: ComponentProps<typeof TotalBalance>["balances"];
    combined: ComponentProps<typeof TotalBalance>["combined"];
    accountBalances: Record<string, string>;
    types: TAccountTypeOption[];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered =
        filters.search !== defaults.search ||
        filters.type !== defaults.type ||
        filters.status !== defaults.status;

    return (
        <AppLayout
            title="Accounts"
            breadcrumbs={[{ title: "Accounts", href: route("accounts.index") }]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Accounts</h1>

                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <Heading
                            variant="small"
                            title={`Accounts (${accounts.length})`}
                            description="Cash, bank, MFS, credit card and loan accounts you track"
                        />
                        <Button
                            className="shrink-0 cursor-pointer"
                            nativeButton={false}
                            aria-label="New account"
                            render={<Link href={route("accounts.create")} />}
                        >
                            <RiAddLine className="size-4" />
                            New
                        </Button>
                    </div>

                    <TotalBalance
                        balances={balances}
                        combined={combined}
                        className="border border-primary/20 bg-primary/5 p-4 dark:bg-primary/10"
                    />

                    <Filters filters={filters} defaults={defaults} types={types} />

                    {accounts.length === 0 ? (
                        <EmptyState
                            icon={RiWallet3Line}
                            title={
                                isFiltered ? "No accounts match your filters" : "No accounts yet"
                            }
                            description={
                                isFiltered
                                    ? "Try a different search or clear the filters"
                                    : "Add your first account to start tracking money"
                            }
                            action={
                                isFiltered
                                    ? { label: "Clear filters", href: route("accounts.index") }
                                    : {
                                          label: "New account",
                                          href: route("accounts.create"),
                                          icon: RiAddLine,
                                      }
                            }
                        />
                    ) : (
                        <div className="flex flex-col divide-y border">
                            {accounts.map((account) => (
                                <Link
                                    key={account.id}
                                    href={route("accounts.show", account.id)}
                                    className={cn(
                                        "flex items-center gap-4 border-l-2 p-4 transition-colors hover:bg-muted/50",
                                        account.color
                                            ? COLORS[account.color].edge
                                            : "border-l-transparent",
                                    )}
                                >
                                    <EntityAvatar
                                        color={account.color}
                                        icon={account.icon}
                                        logo={account.logo?.url}
                                        fallback={ACCOUNT_TYPE_ICONS[account.type]}
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <span className="truncate font-medium">{account.name}</span>
                                        {account.description && (
                                            <span className="truncate text-sm text-muted-foreground">
                                                {account.description}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        {account.archived_at && (
                                            <Badge variant="secondary">Archived</Badge>
                                        )}
                                        <Badge className="hidden sm:inline-flex">
                                            {formatAccountType(account.type)}
                                        </Badge>
                                        <span className="font-medium whitespace-nowrap tabular-nums">
                                            <AccountBalance
                                                type={account.type}
                                                amount={Number(accountBalances[account.id])}
                                                currency={account.currency}
                                            />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Accounts;
