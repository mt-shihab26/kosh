import type { TCurrency } from "@/types/enums";

import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

export const TotalBalance = ({
    balances,
    className,
}: {
    balances: Partial<Record<TCurrency, string>>;
    className?: string;
}) => {
    const entries = Object.entries(balances) as [TCurrency, string][];

    return (
        <div className={cn("flex flex-col gap-1", className)}>
            <span className="text-sm text-muted-foreground">Total balance</span>
            {entries.length === 0 ? (
                <span className="text-2xl font-semibold tabular-nums">
                    <Money amount={0} />
                </span>
            ) : (
                entries.map(([currency, balance]) => (
                    <span key={currency} className="text-2xl font-semibold tabular-nums">
                        <Money amount={Number(balance)} currency={currency} />
                    </span>
                ))
            )}
        </div>
    );
};
