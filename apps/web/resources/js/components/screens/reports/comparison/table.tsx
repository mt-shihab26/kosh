import type { TColor, TCurrency, TIcon } from "@/types/enums";

import { RiArrowRightSLine } from "@remixicon/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Money } from "@/components/elements/money";
import { formatMonth } from "@/lib/formats";
import { cn } from "@/lib/utils";

type TComparisonCategory = {
    id: string | null;
    name: string | null;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    subcategories: number;
    months: Record<string, string>;
    total: string;
};

const Amount = ({ amount, currency }: { amount: number; currency: TCurrency }) =>
    amount === 0 ? (
        <span className="text-muted-foreground">—</span>
    ) : (
        <Money amount={amount} currency={currency} />
    );

export const ComparisonTable = ({
    currency,
    comparison,
    parentName,
    showCurrency,
    onDrillDown,
}: {
    currency: TCurrency;
    comparison: {
        months: string[];
        categories: TComparisonCategory[];
        totals: Record<string, string>;
        total: string;
    };
    parentName: string | null;
    showCurrency: boolean;
    onDrillDown: (id: string) => void;
}) => {
    const count = comparison.months.length;
    const cellClassName = "px-3 py-2 text-right tabular-nums whitespace-nowrap";
    const stickyClassName = "sticky left-0 z-10 bg-background";

    return (
        <div className="flex flex-col gap-2">
            {showCurrency && <span className="text-xs text-muted-foreground">{currency}</span>}
            <div className="-mx-4 overflow-x-auto border-y sm:mx-0 sm:border">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b bg-muted/50 text-xs text-muted-foreground">
                            <th
                                className={cn(
                                    "px-3 py-2 text-left font-medium",
                                    stickyClassName,
                                    "bg-muted",
                                )}
                            >
                                Category
                            </th>
                            {comparison.months.map((month) => (
                                <th key={month} className={cn(cellClassName, "font-medium")}>
                                    {formatMonth(month, true)}
                                </th>
                            ))}
                            <th className={cn(cellClassName, "font-medium")}>Total</th>
                            <th className={cn(cellClassName, "font-medium")}>Average</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {comparison.categories.map((category) => {
                            const name =
                                category.name ??
                                (parentName ? `${parentName} itself` : "Uncategorized");
                            const canDrillDown = category.id !== null && category.subcategories > 0;
                            const label = (
                                <span className="flex min-w-0 items-center gap-2">
                                    <EntityAvatar
                                        color={category.color}
                                        icon={category.icon}
                                        logo={category.logo}
                                        fallback="tag"
                                        className="size-6"
                                    />
                                    <span className="max-w-40 truncate font-medium">{name}</span>
                                    {canDrillDown && (
                                        <RiArrowRightSLine className="size-4 shrink-0 text-muted-foreground" />
                                    )}
                                </span>
                            );

                            return (
                                <tr key={category.id ?? "none"} className="hover:bg-muted/30">
                                    <td className={cn("px-3 py-2", stickyClassName)}>
                                        {canDrillDown ? (
                                            <button
                                                type="button"
                                                className="cursor-pointer text-left hover:underline"
                                                onClick={() => onDrillDown(category.id as string)}
                                            >
                                                {label}
                                            </button>
                                        ) : (
                                            label
                                        )}
                                    </td>
                                    {comparison.months.map((month) => (
                                        <td key={month} className={cellClassName}>
                                            <Amount
                                                amount={Number(category.months[month] ?? 0)}
                                                currency={currency}
                                            />
                                        </td>
                                    ))}
                                    <td className={cn(cellClassName, "font-medium")}>
                                        <Money
                                            amount={Number(category.total)}
                                            currency={currency}
                                        />
                                    </td>
                                    <td className={cn(cellClassName, "text-muted-foreground")}>
                                        <Money
                                            amount={Number(category.total) / count}
                                            currency={currency}
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="border-t bg-muted/50 font-medium">
                            <td className={cn("px-3 py-2", stickyClassName, "bg-muted")}>Total</td>
                            {comparison.months.map((month) => (
                                <td key={month} className={cellClassName}>
                                    <Amount
                                        amount={Number(comparison.totals[month] ?? 0)}
                                        currency={currency}
                                    />
                                </td>
                            ))}
                            <td className={cellClassName}>
                                <Money amount={Number(comparison.total)} currency={currency} />
                            </td>
                            <td className={cellClassName}>
                                <Money
                                    amount={Number(comparison.total) / count}
                                    currency={currency}
                                />
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};
