import type { TColor, TCurrency, TIcon } from "@/types/enums";

import { Link } from "@inertiajs/react";
import { Cell, Pie, PieChart } from "recharts";

import { RiArrowRightSLine } from "@remixicon/react";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Money } from "@/components/elements/money";

import { COLORS } from "@/lib/colors";
import { formatCount, formatNumber } from "@/lib/formats";
import { cn } from "@/lib/utils";

export type TReportCategory = {
    id: string | null;
    name: string | null;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    subcategories: number;
    total: string;
};

const FALLBACK_FILLS = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
];

const fillOf = (category: TReportCategory, index: number): string => {
    if (category.color) {
        return `var(--color-${category.color}-500)`;
    }

    return category.id ? FALLBACK_FILLS[index % FALLBACK_FILLS.length] : "var(--muted-foreground)";
};

export const Breakdown = ({
    currency,
    categories,
    parentName,
    showCurrency,
    onDrillDown,
    transactionsHref,
}: {
    currency: TCurrency;
    categories: TReportCategory[];
    parentName: string | null;
    showCurrency: boolean;
    onDrillDown: (id: string) => void;
    transactionsHref: (id: string) => string;
}) => {
    const total = categories.reduce((sum, category) => sum + Number(category.total), 0);
    const nameOf = (category: TReportCategory): string =>
        category.name ?? (parentName ? `${parentName} itself` : "Uncategorized");

    const data = categories.map((category, index) => ({
        key: category.id ?? "none",
        name: nameOf(category),
        value: Number(category.total),
        fill: fillOf(category, index),
        category,
    }));

    return (
        <div className="grid gap-4 border p-4 *:min-w-0 lg:grid-cols-5">
            <div className="flex flex-col items-center justify-center gap-2 lg:col-span-2">
                {showCurrency && <span className="text-xs text-muted-foreground">{currency}</span>}
                <div className="relative w-full">
                    <ChartContainer
                        config={{}}
                        className="mx-auto aspect-square h-64 w-full max-w-64"
                    >
                        <PieChart>
                            <ChartTooltip
                                content={({ active, payload }) => {
                                    const item = payload?.[0]?.payload as
                                        | (typeof data)[number]
                                        | undefined;

                                    if (!active || !item) {
                                        return null;
                                    }

                                    return (
                                        <div className="border bg-background px-2.5 py-1.5 text-xs shadow-xl">
                                            <div className="font-medium">{item.name}</div>
                                            <div className="tabular-nums">
                                                <Money amount={item.value} currency={currency} />
                                                <span className="ml-2 text-muted-foreground">
                                                    {formatNumber(
                                                        total > 0 ? (item.value / total) * 100 : 0,
                                                        0,
                                                    )}
                                                    %
                                                </span>
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                innerRadius="60%"
                                outerRadius="100%"
                                strokeWidth={2}
                                stroke="var(--background)"
                                className="cursor-pointer"
                                onClick={(entry: { payload?: (typeof data)[number] }) => {
                                    const category = entry.payload?.category;

                                    if (category?.id && category.subcategories > 0) {
                                        onDrillDown(category.id);
                                    }
                                }}
                            >
                                {data.map((item) => (
                                    <Cell key={item.key} fill={item.fill} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ChartContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xs text-muted-foreground">Total</span>
                        <span className="text-lg font-semibold tabular-nums">
                            <Money amount={total} currency={currency} />
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-1 lg:col-span-3">
                {data.map(({ key, name, value, fill, category }) => {
                    const share = total > 0 ? (value / total) * 100 : 0;
                    const content = (
                        <>
                            <div className="flex items-center justify-between gap-4">
                                <span className="flex min-w-0 items-center gap-2">
                                    <EntityAvatar
                                        color={category.color}
                                        icon={category.icon}
                                        logo={category.logo}
                                        fallback="tag"
                                        className="size-6"
                                    />
                                    <span className="flex min-w-0 flex-col">
                                        <span className="truncate text-sm font-medium">{name}</span>
                                        {category.subcategories > 0 && (
                                            <span className="text-xs text-muted-foreground">
                                                {formatCount(
                                                    category.subcategories,
                                                    "subcategory",
                                                    "subcategories",
                                                )}
                                            </span>
                                        )}
                                    </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-1 text-sm tabular-nums">
                                    <Money amount={value} currency={currency} />
                                    <span className="ml-1 w-9 text-right text-xs text-muted-foreground">
                                        {formatNumber(share, 0)}%
                                    </span>
                                    <RiArrowRightSLine
                                        className={cn(
                                            "size-4 text-muted-foreground",
                                            !category.id && "invisible",
                                        )}
                                    />
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-muted">
                                <div
                                    className={cn(
                                        "h-full",
                                        category.color && COLORS[category.color].solid,
                                    )}
                                    style={{
                                        width: `${share}%`,
                                        backgroundColor: category.color ? undefined : fill,
                                    }}
                                />
                            </div>
                        </>
                    );

                    if (category.id && category.subcategories > 0) {
                        const id = category.id;

                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onDrillDown(id)}
                                className="flex cursor-pointer flex-col gap-2 p-2 text-left transition-colors hover:bg-muted/50"
                            >
                                {content}
                            </button>
                        );
                    }

                    if (category.id) {
                        return (
                            <Link
                                key={key}
                                href={transactionsHref(category.id)}
                                className="flex flex-col gap-2 p-2 transition-colors hover:bg-muted/50"
                            >
                                {content}
                            </Link>
                        );
                    }

                    return (
                        <div key={key} className="flex flex-col gap-2 p-2">
                            {content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
