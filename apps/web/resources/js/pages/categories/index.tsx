import type { TCategory, TFile } from "@/types/models";
import type { ComponentProps } from "react";

import { formatCount, formatPath } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiPriceTag3Line } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { EmptyState } from "@/components/elements/empty-state";
import { Filters } from "@/components/screens/categories/filters";
import { CategoryTotals } from "@/components/screens/categories/totals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const Categories = ({
    categories,
    defaults,
    filters,
}: {
    categories: (TCategory & {
        ancestors?: Pick<TCategory, "id" | "name">[];
        logo: TFile | null;
        categories_count: number;
        totals: ComponentProps<typeof CategoryTotals>["totals"];
    })[];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered = filters.search !== defaults.search || filters.status !== defaults.status;

    return (
        <AppLayout
            title="Categories"
            breadcrumbs={[{ title: "Categories", href: route("categories.index") }]}
        >
            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Categories{" "}
                            <span className="text-muted-foreground">({categories.length})</span>
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Group your income and expenses
                        </p>
                    </div>
                    <Button
                        className="cursor-pointer"
                        nativeButton={false}
                        render={<Link href={route("categories.create")} />}
                    >
                        <RiAddLine className="size-4" />
                        New category
                    </Button>
                </div>

                <Filters filters={filters} defaults={defaults} />

                {categories.length === 0 ? (
                    <EmptyState
                        icon={RiPriceTag3Line}
                        title={isFiltered ? "No categories match your filters" : "No categories yet"}
                        description={
                            isFiltered
                                ? "Try a different search or clear the filters"
                                : "Add your first category to organise your money"
                        }
                    />
                ) : (
                    <div className="flex flex-col divide-y border">
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={route("categories.show", category.id)}
                                className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                            >
                                <EntityAvatar
                                    color={category.color}
                                    icon={category.icon}
                                    logo={category.logo?.url}
                                    fallback="tag"
                                />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    {category.ancestors && category.ancestors.length > 0 && (
                                        <span className="truncate text-xs text-muted-foreground">
                                            {formatPath(
                                                category.ancestors
                                                    .toReversed()
                                                    .map((ancestor) => ancestor.name),
                                            )}
                                        </span>
                                    )}
                                    <span className="truncate font-medium">{category.name}</span>
                                    {category.description && (
                                        <span className="truncate text-sm text-muted-foreground">
                                            {category.description}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <CategoryTotals totals={category.totals} />
                                    {category.archived_at && (
                                        <Badge variant="secondary">Archived</Badge>
                                    )}
                                    {category.categories_count > 0 && (
                                        <Badge>
                                            {formatCount(
                                                category.categories_count,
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
        </AppLayout>
    );
};

export default Categories;
