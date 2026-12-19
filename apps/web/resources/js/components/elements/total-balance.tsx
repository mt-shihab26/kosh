import type { TCurrency } from "@/types/enums";

import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

export const TotalBalance = ({
    balances,
    owed = {},
    className,
}: {
    balances: Partial<Record<TCurrency, string>>;
    owed?: Partial<Record<TCurrency, string>>;
    className?: string;
}) => {
    const entries = Object.entries(balances) as [TCurrency, string][];
    const hasLiabilities = Object.keys(owed).length > 0;

    return (
        <div className={cn("flex flex-col gap-1", className)}>
            <span className="text-sm text-muted-foreground">
                {hasLiabilities ? "Net worth" : "Total balance"}
            </span>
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
                                <span className="flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
                                    <span>
                                        Assets{" "}
                                        <span className="font-medium text-foreground">
                                            <Money
                                                amount={Number(balance) + owedAmount}
                                                currency={currency}
                                            />
                                        </span>
                                    </span>
                                    <span>
                                        Owed{" "}
                                        <span className="font-medium text-expense">
                                            <Money amount={owedAmount} currency={currency} />
                                        </span>
                                    </span>
                                </span>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};
