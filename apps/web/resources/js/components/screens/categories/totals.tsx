import { cn } from "@/lib/utils";
import { formatSignedCurrency } from "@/lib/formats";

export const CategoryTotals = ({
    totals,
    className,
}: {
    totals: { income: string; expense: string };
    className?: string;
}) => {
    const income = Number(totals.income);
    const expense = Number(totals.expense);

    if (income === 0 && expense === 0) {
        return null;
    }

    return (
        <div className={cn("flex items-center gap-3 text-sm font-medium tabular-nums", className)}>
            {income > 0 && (
                <span className="text-emerald-600 dark:text-emerald-400">
                    {formatSignedCurrency(income, true)}
                </span>
            )}
            {expense > 0 && (
                <span className="text-destructive">{formatSignedCurrency(expense, false)}</span>
            )}
        </div>
    );
};
