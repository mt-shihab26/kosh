import type { TTag } from "@/types/models";
import type { ComponentProps } from "react";

import { formatCount } from "@/lib/formats";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { Money } from "@/components/elements/money";
import { Link } from "@inertiajs/react";
import { RiArrowLeftRightLine, RiEditLine, RiHashtag } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { DetailList, DetailRow } from "@/components/elements/detail-list";
import { DateTime } from "@/components/elements/date-time";
import { CategoryTotals } from "@/components/screens/categories/totals";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { RecentTransactions } from "@/components/screens/transactions/recent";

const ShowTag = ({
    tag,
    recentTransactions,
}: {
    tag: TTag & {
        transactions_count: number;
        totals: ComponentProps<typeof CategoryTotals>["totals"];
    };
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
}) => {
    const transactionsHref = route("transactions.index", { tag_id: tag.id, from: "", to: "" });

    return (
        <AppLayout
            title={tag.name}
            breadcrumbs={[
                { title: "Tags", href: route("tags.index") },
                { title: tag.name, href: route("tags.show", tag.id) },
            ]}
        >
            <div
                className={cn(
                    "flex flex-wrap items-start justify-between gap-4 border p-4",
                    tag.color ? COLORS[tag.color].band : "bg-muted/50",
                )}
            >
                <div className="flex min-w-0 items-center gap-4">
                    <div
                        className={cn(
                            "flex size-12 shrink-0 items-center justify-center",
                            tag.color
                                ? COLORS[tag.color].tint
                                : "bg-primary/10 text-primary dark:bg-primary/15",
                        )}
                    >
                        <RiHashtag className="size-6" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="text-xl font-semibold tracking-tight break-words">
                            {tag.name}
                        </h1>
                        <span className="text-sm text-muted-foreground">
                            {formatCount(tag.transactions_count, "transaction")}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        className="cursor-pointer"
                        variant="outline"
                        nativeButton={false}
                        aria-label="Edit"
                        render={<Link href={route("tags.edit", tag.id)} />}
                    >
                        <RiEditLine className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                    </Button>

                    <DeleteDialog
                        title="Delete tag"
                        description={
                            tag.transactions_count > 0
                                ? `Are you sure you want to delete "${tag.name}"? It is removed from ${formatCount(tag.transactions_count, "transaction")}, which are kept. This cannot be undone.`
                                : `Are you sure you want to delete "${tag.name}"? This cannot be undone.`
                        }
                        action="Delete tag"
                        url={route("tags.destroy", tag.id)}
                    />
                </div>
            </div>

            <DetailList>
                <DetailRow label="Income" valueClassName="font-medium text-income tabular-nums">
                    <Money amount={tag.totals.income} isPositive />
                </DetailRow>
                <DetailRow label="Expense" valueClassName="font-medium text-expense tabular-nums">
                    <Money amount={tag.totals.expense} isPositive={false} />
                </DetailRow>
                <DetailRow label="Transactions">
                    <Link
                        href={transactionsHref}
                        className="-my-2 inline-flex items-center gap-2 py-2 whitespace-nowrap underline-offset-4 hover:underline"
                    >
                        <RiArrowLeftRightLine className="size-4 text-muted-foreground" />
                        {formatCount(tag.transactions_count, "transaction")}
                    </Link>
                </DetailRow>
                <DetailRow label="Description">{tag.description ?? "—"}</DetailRow>
                <DetailRow label="Created">
                    <DateTime value={tag.created_at} />
                </DetailRow>
            </DetailList>

            <RecentTransactions transactions={recentTransactions} viewAllHref={transactionsHref} />
        </AppLayout>
    );
};

export default ShowTag;
