import type { TCategory, TFile } from "@/types/models";
import type { ComponentProps } from "react";

import { formatCount, formatDateTime } from "@/lib/formats";

import { Money } from "@/components/elements/money";
import { Link } from "@inertiajs/react";
import { RiAddLine, RiArrowLeftRightLine, RiEditLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { CategoryTotals } from "@/components/screens/categories/totals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { RecentTransactions } from "@/components/screens/transactions/recent";

const ShowCategory = ({
    category,
    ancestors,
    recentTransactions,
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
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
}) => {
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
            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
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
                                {category.archived_at && (
                                    <Badge variant="secondary">Archived</Badge>
                                )}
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

                        <DeleteDialog
                            title="Delete category"
                            description={
                                subcategories.length > 0
                                    ? `"${category.name}" has subcategories. Delete or move them first.`
                                    : category.transactions_count > 0
                                      ? `"${category.name}" has transactions. Move them to another category first.`
                                      : `Are you sure you want to delete "${category.name}"? This cannot be undone.`
                            }
                            action="Delete category"
                            url={route("categories.destroy", category.id)}
                            blocked={subcategories.length > 0 || category.transactions_count > 0}
                        />
                    </div>
                </div>

                <dl className="grid gap-4 border p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Income</dt>
                        <dd className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                            <Money amount={Number(category.totals.income)} isPositive />
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Expense</dt>
                        <dd className="font-medium text-destructive tabular-nums">
                            <Money amount={Number(category.totals.expense)} isPositive={false} />
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Transactions</dt>
                        <dd>
                            <Link
                                href={route("transactions.index", {
                                    category_id: category.id,
                                    from: "",
                                    to: "",
                                })}
                                className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
                            >
                                <RiArrowLeftRightLine className="size-4 text-muted-foreground" />
                                {formatCount(category.transactions_count, "transaction")}
                            </Link>
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Description</dt>
                        <dd>{category.description ?? "—"}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Created</dt>
                        <dd>{formatDateTime(category.created_at)}</dd>
                    </div>
                    {category.archived_at && (
                        <div className="flex flex-col gap-1">
                            <dt className="text-sm text-muted-foreground">Archived</dt>
                            <dd>{formatDateTime(category.archived_at)}</dd>
                        </div>
                    )}
                </dl>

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
                            render={
                                <Link
                                    href={route("categories.create", {
                                        category: category.id,
                                    })}
                                />
                            }
                        >
                            <RiAddLine className="size-4" />
                            Add subcategory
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
                                        <span className="truncate">{subcategory.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <CategoryTotals totals={subcategory.totals} />
                                        {subcategory.archived_at && (
                                            <Badge variant="secondary">Archived</Badge>
                                        )}
                                        {subcategory.categories_count > 0 && (
                                            <Badge>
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
                        from: "",
                        to: "",
                    })}
                />
            </div>
        </AppLayout>
    );
};

export default ShowCategory;
