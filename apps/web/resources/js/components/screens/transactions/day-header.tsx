import type { TCurrency } from "@/types/enums";

import { formatCurrency, formatDay } from "@/lib/formats";

export const DayHeader = ({
    date,
    totals,
}: {
    date: string;
    totals: Partial<Record<TCurrency, { income: string; expense: string }>>;
}) => {
    const entries = Object.entries(totals) as [TCurrency, { income: string; expense: string }][];

    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-muted/50 px-4 py-2 text-sm">
            <span className="font-medium">{formatDay(date)}</span>
            <div className="flex flex-col items-end gap-0.5 tabular-nums">
                {entries.map(([currency, { income, expense }]) => (
                    <span key={currency} className="flex gap-3">
                        {Number(income) > 0 && (
                            <span className="text-emerald-600 dark:text-emerald-400">
                                +{formatCurrency(Number(income), currency)}
                            </span>
                        )}
                        {Number(expense) > 0 && (
                            <span className="text-destructive">
                                −{formatCurrency(Number(expense), currency)}
                            </span>
                        )}
                    </span>
                ))}
            </div>
        </div>
    );
};
