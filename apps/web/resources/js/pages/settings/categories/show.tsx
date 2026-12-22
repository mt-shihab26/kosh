import type { TBudget, TBudgetProgress, TCategory, TFile } from "@/types/models";
import type { ComponentProps } from "react";

import { useState } from "react";

import { formatCount, formatCurrentPeriod } from "@/lib/formats";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { Link, router } from "@inertiajs/react";
import {
    RiAddLine,
    RiArchiveLine,
    RiArrowLeftRightLine,
    RiDeleteBinLine,
    RiEditLine,
    RiInboxUnarchiveLine,
} from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { DetailList, DetailRow } from "@/components/elements/detail-list";
import { DateTime } from "@/components/elements/date-time";
import { CategoryTotals, TotalAmounts } from "@/components/screens/settings/categories/totals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { ActionsMenu } from "@/components/elements/actions-menu";
import { RecentTransactions } from "@/components/screens/tracking/transactions/recent";
import { BudgetProgress } from "@/components/screens/tracking/budgets/progress";
import { MonthSwitcher } from "@/components/filters/month-switcher";

const ShowCategory = ({
    category,
    ancestors,
    budgets,
    recentTransactions,
    period,
}: {
    category: TCategory & {
        transactions_count: number;
        logo: TFile | null;
        category: TCategory | null;
        totals: ComponentProps<typeof CategoryTotals>["totals"];
        categories: (TCategory & {
            categories_count: number;
            logo: TFile | null;
            totals: ComponentProps<typeof CategoryTotals>["totals"];
        })[];
    };
    ancestors: Pick<TCategory, "id" | "name">[];
    budgets: (TBudget & { progress: TBudgetProgress })[];
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
    period: ComponentProps<typeof MonthSwitcher>["value"];
}) => {
    const [isDeleting, setIsDeleting] = useState(false);

    const toggleArchived = (): void => {
        router.patch(
            route("categories.update", category.id),
            {
                category_id: category.category_id,
                name: category.name,
                color: category.color,
                icon: category.icon,
                description: category.description,
                archived: !category.archived_at,
            },
            { preserveScroll: true },
        );
    };
    const subcategories = category.categories;

    return (
        <AppLayout
            title={category.name}
            breadcrumbs={[
                { title: "Categories", href: route("categories.index") },
                ...ancestors.toReversed().map((ancestor) => ({
                    title: ancestor.name,
                    href: route("categories.show", ancestor.id),
                })),
                { title: category.name, href: route("categories.show", category.id) },
            ]}
        >
            <div
                className={cn(
                    "flex flex-wrap items-start justify-between gap-4 border p-4",
                    category.color ? COLORS[category.color].band : "bg-muted/50",
                )}
            >
                <div className="flex min-w-0 items-center gap-4">
                    <EntityAvatar
                        color={category.color}
                        icon={category.icon}
                        logo={category.logo?.url}
                        fallback="tag"
                        className="size-12"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="text-xl font-semibold tracking-tight break-words">
                            {category.name}
                        </h1>
                        <div className="flex items-center gap-3">
                            {category.category ? (
                                <Badge variant="outline">{category.category.name}</Badge>
                            ) : (
                                <Badge>Top-level</Badge>
                            )}
                            {category.archived_at && <Badge variant="secondary">Archived</Badge>}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        className="cursor-pointer"
                        variant="outline"
                        nativeButton={false}
                        aria-label="Edit"
                        render={<Link href={route("categories.edit", category.id)} />}
                    >
                        <RiEditLine className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                    </Button>

                    <ActionsMenu
                        actions={[
                            {
                                label: category.archived_at ? "Unarchive" : "Archive",
                                icon: category.archived_at ? RiInboxUnarchiveLine : RiArchiveLine,
                                onClick: toggleArchived,
                            },
                            {
                                label: "Delete",
                                icon: RiDeleteBinLine,
                                isDestructive: true,
                                onClick: () =>
                                    subcategories.length > 0 || category.transactions_count > 0
                                        ? setIsDeleting(true)
                                        : router.delete(route("categories.destroy", category.id)),
                            },
                        ]}
                    />

                    <DeleteDialog
                        title="Delete category"
                        description={
                            subcategories.length > 0
                                ? `"${category.name}" has subcategories. Delete or move them first.`
                                : `"${category.name}" has transactions. Move them to another category first.`
                        }
                        action="Delete category"
                        url={route("categories.destroy", category.id)}
                        open={isDeleting}
                        onOpenChange={setIsDeleting}
                        blocked
                    />
                </div>
            </div>

            <MonthSwitcher
                value={period}
                className="sm:self-start"
                onChange={(range) =>
                    router.get(route("categories.show", category.id), range, {
                        preserveScroll: true,
                        preserveState: true,
                        replace: true,
                    })
                }
                onClear={() =>
                    router.get(
                        route("categories.show", category.id),
                        {},
                        { preserveScroll: true, replace: true },
                    )
                }
            />

            <DetailList>
                <DetailRow label="Income" valueClassName="font-medium text-income tabular-nums">
                    <TotalAmounts totals={category.totals} type="income" />
                </DetailRow>
                <DetailRow label="Expense" valueClassName="font-medium text-expense tabular-nums">
                    <TotalAmounts totals={category.totals} type="expense" />
                </DetailRow>
                <DetailRow label="Transactions">
                    <Link
                        href={route("transactions.index", {
                            category_id: category.id,
                            from: "",
                            to: "",
                        })}
                        className="-my-2 inline-flex items-center gap-2 py-2 whitespace-nowrap underline-offset-4 hover:underline"
                    >
                        <RiArrowLeftRightLine className="size-4 text-muted-foreground" />
                        {formatCount(category.transactions_count, "transaction")}
                    </Link>
                </DetailRow>
                <DetailRow label="Description">{category.description ?? "—"}</DetailRow>
                <DetailRow label="Created">
                    <DateTime value={category.created_at} />
                </DetailRow>
                {category.archived_at && (
                    <DetailRow label="Archived">
                        <DateTime value={category.archived_at} />
                    </DetailRow>
                )}
            </DetailList>

            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="font-medium">
                        Budgets <span className="text-muted-foreground">({budgets.length})</span>
                    </h2>
                    <Button
                        className="cursor-pointer"
                        variant="outline"
                        nativeButton={false}
                        aria-label="Add budget"
                        render={<Link href={route("budgets.create", { category: category.id })} />}
                    >
                        <RiAddLine className="size-4" />
                        <span className="hidden sm:inline">Add budget</span>
                    </Button>
                </div>
                {budgets.length === 0 ? (
                    <p className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No budget yet
                    </p>
                ) : (
                    <div className="flex flex-col divide-y border">
                        {budgets.map((budget) => (
                            <Link
                                key={budget.id}
                                href={route("budgets.edit", budget.id)}
                                className="flex flex-col gap-2 p-4 transition-colors hover:bg-muted/50"
                            >
                                <span className="text-sm font-medium">
                                    {formatCurrentPeriod(budget.period)}
                                </span>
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

            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="font-medium">
                        Subcategories{" "}
                        <span className="text-muted-foreground">({subcategories.length})</span>
                    </h2>
                    <Button
                        className="cursor-pointer"
                        variant="outline"
                        nativeButton={false}
                        aria-label="Add subcategory"
                        render={
                            <Link
                                href={route("categories.create", {
                                    category: category.id,
                                })}
                            />
                        }
                    >
                        <RiAddLine className="size-4" />
                        <span className="hidden sm:inline">Add subcategory</span>
                    </Button>
                </div>
                {subcategories.length === 0 ? (
                    <p className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No subcategories yet
                    </p>
                ) : (
                    <div className="flex flex-col divide-y border">
                        {subcategories.map((subcategory) => (
                            <Link
                                key={subcategory.id}
                                href={route("categories.show", subcategory.id)}
                                className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <EntityAvatar
                                        color={subcategory.color}
                                        icon={subcategory.icon}
                                        logo={subcategory.logo?.url}
                                        fallback="tag"
                                        className="size-8"
                                    />
                                    <div className="flex min-w-0 flex-col gap-0.5">
                                        <span className="truncate">{subcategory.name}</span>
                                        <CategoryTotals
                                            totals={subcategory.totals}
                                            className="text-xs sm:hidden"
                                        />
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <CategoryTotals
                                        totals={subcategory.totals}
                                        className="hidden sm:flex"
                                    />
                                    {subcategory.archived_at && (
                                        <Badge variant="secondary">Archived</Badge>
                                    )}
                                    {subcategory.categories_count > 0 && (
                                        <Badge className="hidden sm:inline-flex">
                                            {formatCount(
                                                subcategory.categories_count,
                                                "subcategory",
                                                "subcategories",
                                            )}
                                        </Badge>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <RecentTransactions
                transactions={recentTransactions}
                viewAllHref={route("transactions.index", {
                    category_id: category.id,
                    ...period,
                })}
            />
        </AppLayout>
    );
};

export default ShowCategory;
