import type { TTransaction } from "@/types/models";

import { RiArrowDownLine, RiArrowLeftRightLine, RiArrowUpLine } from "@remixicon/react";
import { cn } from "@/lib/utils";

export const TransactionIcon = ({
    transaction,
    className,
}: {
    transaction: Pick<TTransaction, "type" | "transaction_id">;
    className?: string;
}) => {
    const Icon =
        transaction.transaction_id !== null
            ? RiArrowLeftRightLine
            : transaction.type === "income"
              ? RiArrowDownLine
              : RiArrowUpLine;

    return (
        <div
            className={cn("flex size-10 shrink-0 items-center justify-center bg-muted", className)}
        >
            <Icon className="size-5 text-muted-foreground" />
        </div>
    );
};
