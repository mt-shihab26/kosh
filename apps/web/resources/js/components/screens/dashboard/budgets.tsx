import type { TBudgetPeriod, TColor, TCurrency, TIcon } from "@/types/enums";
import type { TBudgetProgress } from "@/types/models";

import { formatCurrentPeriod } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { BudgetProgress } from "@/components/screens/budgets/progress";
import { Skeleton } from "@/components/ui/skeleton";

type TDashboardBudget = {
    id: string;
    amount: string;
    period: TBudgetPeriod;
    currency: TCurrency;
    category: {
        id: string;
        name: string;
        color: TColor | null;
        icon: TIcon | null;
        logo: string | null;
    };
    progress: TBudgetProgress;
};

export const Budgets = ({ budgets }: { budgets?: TDashboardBudget[] }) => {
    return (
        <div className="flex flex-col gap-4 border p-4">
            <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Budgets</span>
                    <span className="text-xs text-muted-foreground">The most spent first</span>
                </div>
                <Link
                    href={route("budgets.index")}
                    className="-my-2 shrink-0 py-2 text-sm whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                >
                    {budgets?.length === 0 ? "Set a budget" : "View all"}
                </Link>
            </div>

            {budgets === undefined ? (
                <div className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 2 }, (_, index) => (
                        <div key={index} className="flex flex-col gap-2 p-2">
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-1.5 w-full" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                    ))}
                </div>
            ) : budgets.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                    No budgets yet. Set a limit on a category to see how much is left.
                </div>
            ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                    {budgets.map((budget) => (
                        <Link
                            key={budget.id}
                            href={route("budgets.edit", budget.id)}
                            className="flex flex-col gap-2 p-2 transition-colors hover:bg-muted/50"
                        >
                            <div className="flex min-w-0 items-center justify-between gap-4">
                                <span className="flex min-w-0 items-center gap-2">
                                    <EntityAvatar
                                        color={budget.category.color}
                                        icon={budget.category.icon}
                                        logo={budget.category.logo}
                                        fallback="tag"
                                        className="size-6"
                                    />
                                    <span className="truncate text-sm font-medium">
                                        {budget.category.name}
                                    </span>
                                </span>
                                <span className="shrink-0 text-xs text-muted-foreground">
                                    {formatCurrentPeriod(budget.period)}
                                </span>
                            </div>
                            <BudgetProgress
                                amount={budget.amount}
                                currency={budget.currency}
                                progress={budget.progress}
                            />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};
