import type { ChartConfig } from "@/components/ui/chart";
import type { TCurrency } from "@/types/enums";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Money } from "@/components/elements/money";
import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatCompactNumber, formatDate, formatMonth, formatNumber } from "@/lib/formats";
import { cn } from "@/lib/utils";

const config = {
    balance: { label: "Net worth", color: "var(--primary)" },
} satisfies ChartConfig;

const formatPoint = (date: string, isLong: boolean): string => {
    if (date.length === 7) {
        return formatMonth(date, isLong);
    }

    const [year, month, day] = date.split("-").map(Number);

    return isLong
        ? formatDate(new Date(year, month - 1, day))
        : `${day} ${formatMonth(date.slice(0, 7))}`;
};

export const NetWorthChart = ({
    currency,
    points,
    showCurrency,
    title,
    note,
}: {
    currency: TCurrency;
    points: { date: string; balance: string }[];
    showCurrency: boolean;
    title?: string;
    note?: string;
}) => {
    const gradientId = `net-worth-${useId().replace(/:/g, "")}`;
    const { isHidden } = useHiddenAmounts();
    const isMobile = useIsMobile();

    const first = Number(points[0]?.balance ?? 0);
    const last = Number(points.at(-1)?.balance ?? 0);
    const change = last - first;

    return (
        <div className="flex flex-col gap-4 border p-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">
                        {title ?? (showCurrency ? `Net worth · ${currency}` : "Net worth")}
                    </span>
                    <span className="text-2xl font-semibold tabular-nums">
                        <Money amount={last} currency={currency} />
                    </span>
                    {note && <span className="text-xs text-muted-foreground">{note}</span>}
                </div>
                <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-muted-foreground">
                        Change since {points[0] ? formatPoint(points[0].date, true) : "start"}
                    </span>
                    <span
                        className={cn(
                            "text-sm font-medium tabular-nums",
                            change >= 0 ? "text-income" : "text-expense",
                        )}
                    >
                        <Money
                            amount={Math.abs(change)}
                            currency={currency}
                            isPositive={change >= 0}
                        />
                    </span>
                </div>
            </div>

            <ChartContainer config={config} className="aspect-auto h-72 w-full">
                <AreaChart
                    accessibilityLayer
                    data={points.map((point) => ({
                        date: point.date,
                        balance: Number(point.balance),
                    }))}
                >
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-balance)" stopOpacity={0.3} />
                            <stop
                                offset="95%"
                                stopColor="var(--color-balance)"
                                stopOpacity={0.02}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        minTickGap={24}
                        tickFormatter={(date: string) => formatPoint(date, false)}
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
                                labelFormatter={(date) =>
                                    typeof date === "string" ? formatPoint(date, true) : date
                                }
                                formatter={(value) => (
                                    <div className="flex w-full items-center justify-between gap-4">
                                        <span className="text-muted-foreground">Net worth</span>
                                        <span className="font-medium tabular-nums">
                                            <Money amount={Number(value)} currency={currency} />
                                        </span>
                                    </div>
                                )}
                            />
                        }
                    />
                    <Area
                        type="monotone"
                        dataKey="balance"
                        stroke="var(--color-balance)"
                        strokeWidth={2}
                        fill={`url(#${gradientId})`}
                    />
                </AreaChart>
            </ChartContainer>
            <span className="sr-only">
                {points
                    .map(
                        (point) =>
                            `${formatPoint(point.date, true)}: ${isHidden ? "hidden" : formatNumber(Number(point.balance))}`,
                    )
                    .join("; ")}
            </span>
        </div>
    );
};
