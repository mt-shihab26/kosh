import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";

import type { ChartConfig } from "@/components/ui/chart";
import type { TCurrency } from "@/types/enums";

import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatCompactNumber, formatMonth, formatNumber } from "@/lib/formats";

import { Money } from "@/components/elements/money";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const config = {
    income: { label: "Income", color: "var(--success)" },
    expense: { label: "Expense", color: "var(--destructive)" },
} satisfies ChartConfig;

export const CashFlowChart = ({
    cashFlow,
}: {
    cashFlow?: Partial<Record<TCurrency, { month: string; income: string; expense: string }[]>>;
}) => {
    const { isHidden } = useHiddenAmounts();
    const isMobile = useIsMobile();

    const entries = Object.entries(cashFlow ?? {}) as [
        TCurrency,
        { month: string; income: string; expense: string }[],
    ][];

    return (
        <div className="flex flex-col gap-4 border p-4">
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">Cash flow</span>
                <span className="text-xs text-muted-foreground">
                    Income and expense over the last 12 months
                </span>
            </div>

            {cashFlow === undefined ? (
                <Skeleton className="h-64 w-full" />
            ) : entries.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                    No income or expenses in the last 12 months
                </div>
            ) : (
                entries.map(([currency, months]) => (
                    <div key={currency} className="flex flex-col gap-2">
                        {entries.length > 1 && (
                            <span className="text-xs text-muted-foreground">{currency}</span>
                        )}
                        <ChartContainer config={config} className="aspect-auto h-64 w-full">
                            <BarChart
                                accessibilityLayer
                                data={months.map((month) => ({
                                    month: month.month,
                                    income: Number(month.income),
                                    expense: Number(month.expense),
                                }))}
                            >
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    interval={isMobile ? 0 : "preserveEnd"}
                                    tickFormatter={(month: string) =>
                                        isMobile ? formatMonth(month).charAt(0) : formatMonth(month)
                                    }
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    width={isMobile ? 40 : 56}
                                    tickFormatter={(value: number) =>
                                        isHidden ? "••" : formatCompactNumber(value)
                                    }
                                />
                                <ChartTooltip
                                    content={
                                        <ChartTooltipContent
                                            labelFormatter={(month) =>
                                                typeof month === "string"
                                                    ? formatMonth(month, true)
                                                    : month
                                            }
                                            formatter={(value, name) => (
                                                <div className="flex w-full items-center justify-between gap-4">
                                                    <span className="text-muted-foreground">
                                                        {config[name as keyof typeof config]?.label}
                                                    </span>
                                                    <span className="font-medium tabular-nums">
                                                        <Money
                                                            amount={Number(value)}
                                                            currency={currency}
                                                        />
                                                    </span>
                                                </div>
                                            )}
                                        />
                                    }
                                />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Bar dataKey="income" fill="var(--color-income)" />
                                <Bar dataKey="expense" fill="var(--color-expense)" />
                            </BarChart>
                        </ChartContainer>
                        <span className="sr-only">
                            {months
                                .map(
                                    (month) =>
                                        `${formatMonth(month.month, true)}: income ${formatNumber(Number(month.income))}, expense ${formatNumber(Number(month.expense))}`,
                                )
                                .join("; ")}
                        </span>
                    </div>
                ))
            )}
        </div>
    );
};
