import type { TTag } from "@/types/models";
import type { ComponentProps } from "react";

import { formatCount } from "@/lib/formats";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiHashtag } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EmptyState } from "@/components/elements/empty-state";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Filters } from "@/components/screens/settings/tags/filters";
import { CategoryTotals } from "@/components/screens/settings/categories/totals";
import { Button } from "@/components/ui/button";

const Tags = ({
    tags,
    defaults,
    filters,
}: {
    tags: (TTag & {
        transactions_count: number;
        totals: ComponentProps<typeof CategoryTotals>["totals"];
    })[];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered = filters.search !== defaults.search;

    return (
        <AppLayout title="Tags" breadcrumbs={[{ title: "Tags", href: route("tags.index") }]}>
            <SettingsLayout>
                <h1 className="sr-only">Tags</h1>

                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <Heading
                            variant="small"
                            title={`Tags (${tags.length})`}
                            description="Group transactions across categories, like a trip or an event"
                        />
                        <Button
                            className="shrink-0 cursor-pointer"
                            nativeButton={false}
                            aria-label="New tag"
                            render={<Link href={route("tags.create")} />}
                        >
                            <RiAddLine className="size-4" />
                            New
                        </Button>
                    </div>

                    <Filters filters={filters} defaults={defaults} />

                    {tags.length === 0 ? (
                        <EmptyState
                            icon={RiHashtag}
                            title={isFiltered ? "No tags match your search" : "No tags yet"}
                            description={
                                isFiltered
                                    ? "Try a different search"
                                    : "Add a tag here, or create one while adding a transaction"
                            }
                            action={
                                isFiltered
                                    ? { label: "Clear search", href: route("tags.index") }
                                    : {
                                          label: "New tag",
                                          href: route("tags.create"),
                                          icon: RiAddLine,
                                      }
                            }
                        />
                    ) : (
                        <div className="flex flex-col divide-y border">
                            {tags.map((tag) => (
                                <Link
                                    key={tag.id}
                                    href={route("tags.show", tag.id)}
                                    className={cn(
                                        "flex items-center gap-4 border-l-2 p-4 transition-colors hover:bg-muted/50",
                                        tag.color ? COLORS[tag.color].edge : "border-l-transparent",
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "flex size-10 shrink-0 items-center justify-center",
                                            tag.color
                                                ? COLORS[tag.color].tint
                                                : "bg-primary/10 text-primary dark:bg-primary/15",
                                        )}
                                    >
                                        <RiHashtag className="size-5" />
                                    </div>
                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <span className="truncate font-medium">{tag.name}</span>
                                        {tag.description && (
                                            <span className="truncate text-sm text-muted-foreground">
                                                {tag.description}
                                            </span>
                                        )}
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <CategoryTotals totals={tag.totals} />
                                            <span className="text-xs text-muted-foreground">
                                                {formatCount(tag.transactions_count, "transaction")}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Tags;
