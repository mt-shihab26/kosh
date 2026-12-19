import type { TCurrency } from "@/types/enums";
import type { TBudgetProgress } from "@/types/models";

import { cn } from "@/lib/utils";

import { Money } from "@/components/elements/money";

export const BudgetProgress = ({
    amount,
    currency,
    progress,
    className,
}: {
    amount: string;
    currency: TCurrency;
    progress: TBudgetProgress;
    className?: string;
}) => {
    const remaining = Number(progress.remaining);
    const isOver = progress.percent > 100;
    const isNear = !isOver && progress.percent > 80;

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            <div
                className="h-1.5 w-full bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(progress.percent, 100)}
            >
                <div
                    className={cn(
                        "h-full",
                        isOver ? "bg-destructive" : isNear ? "bg-warning" : "bg-primary",
                    )}
                    style={{ width: `${Math.min(progress.percent, 100)}%` }}
                />
            </div>
            <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground tabular-nums sm:text-sm">
                <span className="min-w-0 truncate">
                    <Money amount={Number(progress.spent)} currency={currency} /> of{" "}
                    <Money amount={Number(amount)} currency={currency} />
                </span>
                <span
                    className={cn(
                        "shrink-0 font-medium",
                        isOver ? "text-destructive" : isNear ? "text-warning" : "text-foreground",
                    )}
                >
                    <Money amount={Math.abs(remaining)} currency={currency} />{" "}
                    {remaining < 0 ? "over" : "left"}
                </span>
            </div>
        </div>
    );
};
