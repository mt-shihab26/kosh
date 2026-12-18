import type { TColor, TCurrency, TIcon } from "@/types/enums";

import { formatNumber } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";
import { Link } from "@inertiajs/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Skeleton } from "@/components/ui/skeleton";

import { COLORS } from "@/lib/colors";

type TTopCategory = {
    id: string | null;
    name: string | null;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    total: string;
};

const Row = ({
    category,
    currency,
    share,
}: {
    category: TTopCategory;
    currency: TCurrency;
    share: number;
}) => {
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
                    <span className="truncate text-sm font-medium">
                        {category.name ?? "Uncategorized"}
                    </span>
                </span>
                <span className="shrink-0 text-sm tabular-nums">
                    <Money amount={Number(category.total)} currency={currency} />
                    <span className="ml-2 text-xs text-muted-foreground">
                        {formatNumber(share, 0)}%
                    </span>
                </span>
            </div>
            <div className="h-1.5 w-full bg-muted">
                <div
                    className={cn(
                        "h-full",
                        category.color ? COLORS[category.color].solid : "bg-destructive",
                    )}
                    style={{ width: `${share}%` }}
                />
            </div>
        </>
    );

    return category.id ? (
        <Link
            href={route("categories.show", category.id)}
            className="flex flex-col gap-2 p-2 transition-colors hover:bg-muted/50"
        >
            {content}
        </Link>
    ) : (
        <div className="flex flex-col gap-2 p-2">{content}</div>
    );
};

export const TopCategories = ({
    topCategories,
    totals,
}: {
    topCategories?: Partial<Record<TCurrency, TTopCategory[]>>;
    totals: Partial<Record<TCurrency, { expense: string }>>;
}) => {
    const entries = Object.entries(topCategories ?? {}) as [TCurrency, TTopCategory[]][];

    return (
        <div className="flex flex-col gap-4 border p-4">
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">Top spending</span>
                <span className="text-xs text-muted-foreground">Biggest categories this month</span>
            </div>

            {topCategories === undefined ? (
                <div className="flex flex-col gap-4">
                    {Array.from({ length: 5 }, (_, index) => (
                        <div key={index} className="flex flex-col gap-2 p-2">
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-1.5 w-full" />
                        </div>
                    ))}
                </div>
            ) : entries.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
                    No expenses this month
                </div>
            ) : (
                entries.map(([currency, categories]) => {
                    const total = Number(totals[currency]?.expense ?? 0);

                    return (
                        <div key={currency} className="flex flex-col gap-1">
                            {entries.length > 1 && (
                                <span className="text-xs text-muted-foreground">{currency}</span>
                            )}
                            {categories.map((category) => (
                                <Row
                                    key={category.id ?? "uncategorized"}
                                    category={category}
                                    currency={currency}
                                    share={total > 0 ? (Number(category.total) / total) * 100 : 0}
                                />
                            ))}
                        </div>
                    );
                })
            )}
        </div>
    );
};
