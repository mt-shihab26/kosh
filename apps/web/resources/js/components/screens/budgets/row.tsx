import type { TBudget, TBudgetProgress, TCategory, TFile } from "@/types/models";

import { formatDateRange } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { BudgetProgress } from "@/components/screens/budgets/progress";
import { Badge } from "@/components/ui/badge";

const PERIODS = { weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };

export const BudgetRow = ({
    budget,
}: {
    budget: TBudget & {
        category: Pick<TCategory, "id" | "name" | "color" | "icon"> & { logo: TFile | null };
        progress: TBudgetProgress;
    };
}) => {
    return (
        <Link
            href={route("budgets.edit", budget.id)}
            className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-muted/50 sm:p-4"
        >
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <EntityAvatar
                    color={budget.category.color}
                    icon={budget.category.icon}
                    logo={budget.category.logo?.url}
                    fallback="tag"
                    className="size-8 sm:size-10"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium sm:text-base">
                        {budget.category.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground sm:text-sm">
                        {PERIODS[budget.period]} ·{" "}
                        {formatDateRange(budget.progress.from, budget.progress.to)}
                    </span>
                </div>
                {budget.archived_at && (
                    <Badge variant="secondary" className="shrink-0">
                        Archived
                    </Badge>
                )}
            </div>

            {!budget.archived_at && (
                <BudgetProgress
                    amount={budget.amount}
                    currency={budget.currency}
                    progress={budget.progress}
                />
            )}
        </Link>
    );
};
