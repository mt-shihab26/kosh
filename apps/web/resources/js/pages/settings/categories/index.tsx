import type { TCategory, TFile } from "@/types/models";
import type { ComponentProps } from "react";

import { formatCount, formatPath } from "@/lib/formats";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiPriceTag3Line } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { EmptyState } from "@/components/elements/empty-state";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Filters } from "@/components/screens/settings/categories/filters";
import { CategoryTotals, hasTotals } from "@/components/screens/settings/categories/totals";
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
            <SettingsLayout>
                <h1 className="sr-only">Categories</h1>

                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <Heading
                            variant="small"
                            title={`Categories (${categories.length})`}
                            description="Group your income and expenses"
                        />
                        <Button
                            className="shrink-0 cursor-pointer"
                            nativeButton={false}
                            aria-label="New category"
                            render={<Link href={route("categories.create")} />}
                        >
                            <RiAddLine className="size-4" />
                            New
                        </Button>
                    </div>

                    <Filters filters={filters} defaults={defaults} />

                    {categories.length === 0 ? (
                        <EmptyState
                            icon={RiPriceTag3Line}
                            title={
                                isFiltered
                                    ? "No categories match your filters"
                                    : "No categories yet"
                            }
                            description={
                                isFiltered
                                    ? "Try a different search or clear the filters"
                                    : "Add your first category to organise your money"
                            }
                            action={
                                isFiltered
                                    ? { label: "Clear filters", href: route("categories.index") }
                                    : {
                                          label: "New category",
                                          href: route("categories.create"),
                                          icon: RiAddLine,
                                      }
                            }
                        />
                    ) : (
                        <div className="flex flex-col divide-y border">
                            {categories.map((category) => (
                                <Link
                                    key={category.id}
                                    href={route("categories.show", category.id)}
                                    className={cn(
                                        "flex items-center gap-4 border-l-2 p-4 transition-colors hover:bg-muted/50",
                                        category.color
                                            ? COLORS[category.color].edge
                                            : "border-l-transparent",
                                    )}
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
                                        <span className="truncate font-medium">
                                            {category.name}
                                        </span>
                                        {category.description && (
                                            <span className="truncate text-sm text-muted-foreground">
                                                {category.description}
                                            </span>
                                        )}
                                        {(hasTotals(category.totals) ||
                                            category.categories_count > 0) && (
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                <CategoryTotals totals={category.totals} />
                                                {category.categories_count > 0 && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatCount(
                                                            category.categories_count,
                                                            "subcategory",
                                                            "subcategories",
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {category.archived_at && (
                                        <Badge variant="secondary" className="shrink-0">
                                            Archived
                                        </Badge>
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Categories;
