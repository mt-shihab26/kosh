import type { TCurrency } from "@/types/enums";

import { cn } from "@/lib/utils";
import { formatDateRange, formatNumber } from "@/lib/formats";

import { Money } from "@/components/elements/money";
import { Link } from "@inertiajs/react";

type TTotals = {
    income: string;
    expense: string;
    net: string;
};

const Change = ({
    current,
    previous,
    comparedTo,
    isGoodWhenUp,
}: {
    current: number;
    previous: number;
    comparedTo: string;
    isGoodWhenUp: boolean;
}) => {
    if (previous === 0 || current === 0) {
        return <span className="text-xs text-muted-foreground">— {comparedTo}</span>;
    }

    const change = ((current - previous) / Math.abs(previous)) * 100;
    const isUp = change >= 0;

    return (
        <span
            className={cn(
                "w-fit px-1.5 py-0.5 text-xs tabular-nums",
                isUp === isGoodWhenUp
                    ? "bg-income/10 text-income dark:bg-income/15"
                    : "bg-expense/10 text-expense dark:bg-expense/15",
            )}
        >
            {isUp ? "↑" : "↓"}
            {formatNumber(Math.abs(change), 0)}% {comparedTo}
        </span>
    );
};

const Totals = ({
    currency,
    current,
    previous,
    comparedTo,
}: {
    currency: TCurrency;
    current?: TTotals;
    previous?: TTotals;
    comparedTo: string;
}) => {
    const net = Number(current?.net ?? 0);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Net</span>
                <span
                    className={cn("text-2xl font-semibold tabular-nums", net < 0 && "text-expense")}
                >
                    {net === 0 ? (
                        <Money amount={0} currency={currency} />
                    ) : (
                        <Money amount={Math.abs(net)} currency={currency} isPositive={net > 0} />
                    )}
                </span>
            </div>

            <dl className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                    <dt className="text-xs text-muted-foreground">Income</dt>
                    <dd className="text-sm font-medium whitespace-nowrap text-income tabular-nums">
                        <Money amount={Number(current?.income ?? 0)} currency={currency} />
                    </dd>
                    <Change
                        current={Number(current?.income ?? 0)}
                        previous={Number(previous?.income ?? 0)}
                        comparedTo={comparedTo}
                        isGoodWhenUp
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <dt className="text-xs text-muted-foreground">Expense</dt>
                    <dd className="text-sm font-medium whitespace-nowrap text-expense tabular-nums">
                        <Money amount={Number(current?.expense ?? 0)} currency={currency} />
                    </dd>
                    <Change
                        current={Number(current?.expense ?? 0)}
                        previous={Number(previous?.expense ?? 0)}
                        comparedTo={comparedTo}
                        isGoodWhenUp={false}
                    />
                </div>
            </dl>
        </div>
    );
};

export const PeriodSummary = ({
    title,
    comparedTo,
    summary,
}: {
    title: string;
    comparedTo: string;
    summary: {
        from: string;
        to: string;
        current: Partial<Record<TCurrency, TTotals>>;
        previous: Partial<Record<TCurrency, TTotals>>;
        combined?: {
            currency: TCurrency;
            current: TTotals;
            previous: TTotals;
            missing: TCurrency[];
        } | null;
    };
}) => {
    const currencies = [
        ...new Set([...Object.keys(summary.current), ...Object.keys(summary.previous)]),
    ] as TCurrency[];
    const combined = summary.combined;

    return (
        <Link
            href={route("transactions.index", { from: summary.from, to: summary.to })}
            className="flex flex-col gap-4 border p-4 transition-colors hover:bg-muted/50"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="text-sm font-medium whitespace-nowrap">
                    {title}
                    {combined && (
                        <span className="font-normal text-muted-foreground">
                            {" "}
                            in {combined.currency}
                        </span>
                    )}
                </span>
                <span className="text-xs text-muted-foreground">
                    {formatDateRange(summary.from, summary.to)}
                </span>
            </div>

            {combined ? (
                <>
                    <Totals
                        currency={combined.currency}
                        current={combined.current}
                        previous={combined.previous}
                        comparedTo={comparedTo}
                    />
                    <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground tabular-nums">
                        {currencies.map((currency) => (
                            <span key={currency}>
                                {currency} net{" "}
                                <Money
                                    amount={Number(summary.current[currency]?.net ?? 0)}
                                    currency={currency}
                                />
                                {combined.missing.includes(currency) && " (no rate, not in total)"}
                            </span>
                        ))}
                    </span>
                </>
            ) : (
                (currencies.length > 0 ? currencies : (["BDT"] as TCurrency[])).map((currency) => (
                    <Totals
                        key={currency}
                        currency={currency}
                        current={summary.current[currency]}
                        previous={summary.previous[currency]}
                        comparedTo={comparedTo}
                    />
                ))
            )}
        </Link>
    );
};
