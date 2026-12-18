import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

type TTotals = { income: number; expense: number };

export const hasTotals = (totals: TTotals): boolean => {
    return totals.income !== 0 || totals.expense !== 0;
};

export const CategoryTotals = ({
    totals,
    className,
}: {
    totals: TTotals;
    className?: string;
}) => {
    const { income, expense } = totals;

    if (!hasTotals(totals)) {
        return null;
    }

    return (
        <div
            className={cn(
                "flex items-center gap-3 text-sm font-medium whitespace-nowrap tabular-nums",
                className,
            )}
        >
            {income > 0 && (
                <span className="text-emerald-600 dark:text-emerald-400">
                    <Money amount={income} isPositive />
                </span>
            )}
            {expense > 0 && (
                <span className="text-destructive">
                    <Money amount={expense} isPositive={false} />
                </span>
            )}
        </div>
    );
};
