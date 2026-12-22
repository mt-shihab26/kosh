import type { TCurrency } from "@/types/enums";

import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

type TTotals = Partial<Record<TCurrency, { income: string; expense: string }>>;

const entries = (totals: TTotals) =>
    (Object.entries(totals) as [TCurrency, { income: string; expense: string }][]).map(
        ([currency, { income, expense }]) => ({
            currency,
            income: Number(income),
            expense: Number(expense),
        }),
    );

export const hasTotals = (totals: TTotals): boolean => {
    return entries(totals).some(({ income, expense }) => income !== 0 || expense !== 0);
};

export const TotalAmounts = ({
    totals,
    type,
    currency,
}: {
    totals: TTotals;
    type: "income" | "expense";
    currency?: TCurrency;
}) => {
    const amounts = entries(totals).filter((entry) => entry[type] !== 0);

    if (amounts.length === 0) {
        return <Money amount={0} currency={currency} isPositive={type === "income"} />;
    }

    return (
        <span className="inline-flex flex-col items-end gap-0.5">
            {amounts.map((entry) => (
                <span key={entry.currency}>
                    <Money
                        amount={entry[type]}
                        currency={entry.currency}
                        isPositive={type === "income"}
                    />
                </span>
            ))}
        </span>
    );
};

export const CategoryTotals = ({ totals, className }: { totals: TTotals; className?: string }) => {
    if (!hasTotals(totals)) {
        return null;
    }

    return (
        <div
            className={cn(
                "flex flex-wrap items-center gap-x-3 text-sm font-medium whitespace-nowrap tabular-nums",
                className,
            )}
        >
            {entries(totals).map(({ currency, income, expense }) => (
                <span key={currency} className="flex items-center gap-3">
                    {income > 0 && (
                        <span className="text-income">
                            <Money amount={income} currency={currency} isPositive />
                        </span>
                    )}
                    {expense > 0 && (
                        <span className="text-expense">
                            <Money amount={expense} currency={currency} isPositive={false} />
                        </span>
                    )}
                </span>
            ))}
        </div>
    );
};
