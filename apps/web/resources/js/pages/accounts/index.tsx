import type { TAccount, TFile } from "@/types/models";
import type { TAccountTypeOption } from "@/types/options";
import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiWallet3Line } from "@remixicon/react";
import { formatCurrency } from "@/lib/formats";
import { AppLayout } from "@/layouts/app-layout";
import { Filters } from "@/components/screens/accounts/filters";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { TotalBalance } from "@/components/elements/total-balance";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const Accounts = ({
    accounts,
    balances,
    types,
    defaults,
    filters,
}: {
    accounts: (TAccount & { logo: TFile | null })[];
    balances: ComponentProps<typeof TotalBalance>["balances"];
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
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Accounts{" "}
                            <span className="text-muted-foreground">({accounts.length})</span>
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Cash, bank and MFS accounts you track
                        </p>
                    </div>
                    <Button
                        className="cursor-pointer"
                        nativeButton={false}
                        render={<Link href={route("accounts.create")} />}
                    >
                        <RiAddLine className="size-4" />
                        New account
                    </Button>
                </div>

                <TotalBalance balances={balances} className="border p-4" />

                <Filters filters={filters} defaults={defaults} types={types} />

                {accounts.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 border border-dashed p-10 text-center">
                        <div className="flex size-12 items-center justify-center bg-muted">
                            <RiWallet3Line className="size-6 text-muted-foreground" />
                        </div>
                        <p className="font-medium">
                            {isFiltered ? "No accounts match your filters" : "No accounts yet"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {isFiltered
                                ? "Try a different search or clear the filters"
                                : "Add your first account to start tracking money"}
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col divide-y border">
                        {accounts.map((account) => (
                            <Link
                                key={account.id}
                                href={route("accounts.show", account.id)}
                                className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                            >
                                <EntityAvatar
                                    color={account.color}
                                    icon={account.icon}
                                    logo={account.logo?.url}
                                    fallback="wallet"
                                />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <span className="truncate font-medium">{account.name}</span>
                                    {account.description && (
                                        <span className="truncate text-sm text-muted-foreground">
                                            {account.description}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    {account.archived_at && (
                                        <Badge variant="secondary">Archived</Badge>
                                    )}
                                    <Badge>{account.type}</Badge>
                                    <span className="font-medium tabular-nums">
                                        {formatCurrency(
                                            Number(account.opening_balance),
                                            account.currency,
                                        )}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default Accounts;
