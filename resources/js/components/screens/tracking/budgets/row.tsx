import type { TBudget, TBudgetProgress, TCategory, TFile } from "@/types/models";

import { formatDateRange } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { RiEditLine } from "@remixicon/react";
import { ActionsMenu } from "@/components/elements/actions-menu";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { BudgetProgress } from "@/components/screens/tracking/budgets/progress";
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
        <div className="relative flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-muted/50 sm:p-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <EntityAvatar
                    color={budget.category.color}
                    icon={budget.category.icon}
                    logo={budget.category.logo?.url}
                    fallback="tag"
                    className="size-8 sm:size-10"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link
                        href={route("transactions.index", {
                            category_id: budget.category.id,
                            type: "expense",
                            from: budget.progress.from,
                            to: budget.progress.to,
                        })}
                        className="truncate text-sm font-medium after:absolute after:inset-0 sm:text-base"
                    >
                        {budget.category.name}
                    </Link>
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
                <ActionsMenu
                    className="relative z-10 shrink-0"
                    actions={[
                        {
                            label: "Edit",
                            icon: RiEditLine,
                            href: route("budgets.edit", budget.id),
                        },
                    ]}
                />
            </div>

            {!budget.archived_at && (
                <BudgetProgress
                    amount={budget.amount}
                    currency={budget.currency}
                    progress={budget.progress}
                />
            )}
        </div>
    );
};
