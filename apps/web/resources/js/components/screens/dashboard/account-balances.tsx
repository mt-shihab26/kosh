import type { TAccount, TFile } from "@/types/models";

import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Money } from "@/components/elements/money";

export const AccountBalances = ({
    accounts,
    balances,
}: {
    accounts: (Pick<TAccount, "id" | "name" | "type" | "color" | "icon" | "currency"> & {
        logo: TFile | null;
    })[];
    balances: Record<string, string>;
}) => {
    if (accounts.length === 0) {
        return null;
    }

    return (
        <div className="grid gap-px border-t border-primary/15 pt-3 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((account) => {
                const balance = Number(balances[account.id] ?? 0);

                return (
                    <Link
                        key={account.id}
                        href={route("transactions.index", {
                            account_id: account.id,
                            from: "",
                            to: "",
                        })}
                        prefetch
                        className="flex min-w-0 items-center gap-3 py-2 transition-colors hover:bg-primary/5 sm:px-2"
                    >
                        <EntityAvatar
                            color={account.color}
                            icon={account.icon}
                            logo={account.logo?.url}
                            fallback="wallet"
                            className="size-8"
                        />
                        <span className="min-w-0 flex-1 truncate text-sm">{account.name}</span>
                        <span
                            className={cn(
                                "shrink-0 text-sm font-medium tabular-nums",
                                balance < 0 && "text-expense",
                            )}
                        >
                            <Money amount={balance} currency={account.currency} />
                        </span>
                    </Link>
                );
            })}
        </div>
    );
};
