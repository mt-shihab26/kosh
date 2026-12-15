import type { TCategory, TFile, TTransaction } from "@/types/models";

import { RiArrowDownLine, RiArrowLeftRightLine, RiArrowUpLine } from "@remixicon/react";
import { cn } from "@/lib/utils";

import { EntityAvatar } from "@/components/elements/entity-avatar";

/**
 * A transfer's ⇄ icon, or else the category's avatar with a small income or expense arrow in its corner.
 */
export const TransactionIcon = ({
    transaction,
    category,
    className,
}: {
    transaction: Pick<TTransaction, "type" | "transaction_id">;
    category?: (Pick<TCategory, "color" | "icon"> & { logo: TFile | null }) | null;
    className?: string;
}) => {
    if (transaction.transaction_id !== null) {
        return (
            <div
                className={cn(
                    "flex size-10 shrink-0 items-center justify-center bg-muted",
                    className,
                )}
            >
                <RiArrowLeftRightLine className="size-5 text-muted-foreground" />
            </div>
        );
    }

    const isIncome = transaction.type === "income";
    const Arrow = isIncome ? RiArrowDownLine : RiArrowUpLine;

    return (
        <div className={cn("relative size-10 shrink-0", className)}>
            <EntityAvatar
                color={category?.color ?? null}
                icon={category?.icon ?? null}
                logo={category?.logo?.url}
                fallback="tag"
                className="size-full"
            />
            <span
                className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center border bg-background"
                aria-label={isIncome ? "Income" : "Expense"}
            >
                <Arrow
                    className={cn(
                        "size-3",
                        isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-destructive",
                    )}
                />
            </span>
        </div>
    );
};
