import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

export const CategoryTotals = ({
    totals,
    className,
}: {
    totals: { income: number; expense: number };
    className?: string;
}) => {
    const { income, expense } = totals;

    if (income === 0 && expense === 0) {
        return null;
    }

    return (
        <div className={cn("flex items-center gap-3 text-sm font-medium tabular-nums", className)}>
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
