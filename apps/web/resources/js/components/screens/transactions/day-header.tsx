import type { TCurrency } from "@/types/enums";

import { formatDay } from "@/lib/formats";

import { Money } from "@/components/elements/money";

export const DayHeader = ({
    date,
    totals,
}: {
    date: string;
    totals: Partial<Record<TCurrency, { income: string; expense: string }>>;
}) => {
    const entries = Object.entries(totals) as [TCurrency, { income: string; expense: string }][];

    return (
        <div className="sticky top-16 z-10 flex items-center justify-between gap-4 bg-muted px-4 py-2 text-xs sm:static sm:bg-muted/50 sm:text-sm">
            <span className="shrink-0 font-medium">{formatDay(date)}</span>
            <div className="flex flex-col items-end gap-0.5 tabular-nums">
                {entries.map(([currency, { income, expense }]) => (
                    <span key={currency} className="flex gap-3">
                        {Number(income) > 0 && (
                            <span className="text-income">
                                <Money amount={Number(income)} currency={currency} isPositive />
                            </span>
                        )}
                        {Number(expense) > 0 && (
                            <span className="text-expense">
                                <Money
                                    amount={Number(expense)}
                                    currency={currency}
                                    isPositive={false}
                                />
                            </span>
                        )}
                    </span>
                ))}
            </div>
        </div>
    );
};
