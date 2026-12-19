import type { TCurrency } from "@/types/enums";

import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { Money } from "@/components/elements/money";

export type TCombinedBalance = {
    currency: TCurrency;
    balance: string;
    owed: string;
    missing: TCurrency[];
};

const AssetsAndOwed = ({
    balance,
    owedAmount,
    currency,
}: {
    balance: number;
    owedAmount: number;
    currency: TCurrency;
}) => (
    <span className="flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
        <span>
            Assets{" "}
            <span className="font-medium text-foreground">
                <Money amount={balance + owedAmount} currency={currency} />
            </span>
        </span>
        <span>
            Owed{" "}
            <span className="font-medium text-expense">
                <Money amount={owedAmount} currency={currency} />
            </span>
        </span>
    </span>
);

export const TotalBalance = ({
    balances,
    owed = {},
    combined = null,
    className,
}: {
    balances: Partial<Record<TCurrency, string>>;
    owed?: Partial<Record<TCurrency, string>>;
    combined?: TCombinedBalance | null;
    className?: string;
}) => {
    const entries = Object.entries(balances) as [TCurrency, string][];
    const hasLiabilities = Object.keys(owed).length > 0;
    const label = hasLiabilities ? "Net worth" : "Total balance";

    if (combined) {
        const owedAmount = -Math.min(Number(combined.owed), 0);

        return (
            <div className={cn("flex flex-col gap-1", className)}>
                <span className="text-sm text-muted-foreground">
                    {label} in {combined.currency}
                </span>
                <span className="text-2xl font-semibold tabular-nums">
                    <Money amount={Number(combined.balance)} currency={combined.currency} />
                </span>
                {owedAmount > 0 && (
                    <AssetsAndOwed
                        balance={Number(combined.balance)}
                        owedAmount={owedAmount}
                        currency={combined.currency}
                    />
                )}
                <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground tabular-nums">
                    {entries.map(([currency, balance]) => (
                        <span key={currency}>
                            {currency} <Money amount={Number(balance)} currency={currency} />
                            {combined.missing.includes(currency) && " (not in total)"}
                        </span>
                    ))}
                </span>
                {combined.missing.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                        No rate for {combined.missing.join(", ")} yet.{" "}
                        <Link
                            href={route("exchange-rates.index")}
                            className="text-primary underline-offset-4 hover:underline"
                        >
                            Set exchange rates
                        </Link>
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className={cn("flex flex-col gap-1", className)}>
            <span className="text-sm text-muted-foreground">{label}</span>
            {entries.length === 0 ? (
                <span className="text-2xl font-semibold tabular-nums">
                    <Money amount={0} />
                </span>
            ) : (
                entries.map(([currency, balance]) => {
                    const owedAmount = -Math.min(Number(owed[currency] ?? 0), 0);

                    return (
                        <div key={currency} className="flex flex-col gap-1">
                            <span className="text-2xl font-semibold tabular-nums">
                                <Money amount={Number(balance)} currency={currency} />
                            </span>
                            {hasLiabilities && owedAmount > 0 && (
                                <AssetsAndOwed
                                    balance={Number(balance)}
                                    owedAmount={owedAmount}
                                    currency={currency}
                                />
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};
