import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import type { TCategory, TFile } from "@/types/models";
import type { ComponentProps } from "react";

import { useForm } from "@inertiajs/react";
import { formatCount, formatDateTime, formatSignedCurrency } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import {
    RiAddLine,
    RiArrowLeftRightLine,
    RiDeleteBinLine,
    RiEditLine,
} from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { CategoryTotals } from "@/components/screens/categories/totals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const ShowCategory = ({
    category,
    ancestors,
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
}) => {
    const { delete: destroy, processing } = useForm({});

    const deleteCategory = (): void => {
        destroy(route("categories.destroy", category.id));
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
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <EntityAvatar
                            color={category.color}
                            icon={category.icon}
                            logo={category.logo?.url}
                            fallback="tag"
                            className="size-12"
                        />
                        <div className="flex flex-col gap-1">
                            <h1 className="text-xl font-semibold tracking-tight">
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
                            render={<Link href={route("categories.edit", category.id)} />}
                        >
                            <RiEditLine className="size-4" />
                            Edit
                        </Button>

                        <Dialog>
                            <DialogTrigger
                                render={<Button className="cursor-pointer" variant="destructive" />}
                            >
                                <RiDeleteBinLine className="size-4" />
                                Delete
                            </DialogTrigger>
                            <DialogContent>
                                <DialogTitle>Delete category</DialogTitle>
                                <DialogDescription>
                                    {subcategories.length > 0
                                        ? `"${category.name}" has subcategories. Delete or move them first.`
                                        : category.transactions_count > 0
                                          ? `"${category.name}" has transactions. Move them to another category first.`
                                          : `Are you sure you want to delete "${category.name}"? This cannot be undone.`}
                                </DialogDescription>
                                <DialogFooter className="gap-2">
                                    <DialogClose
                                        render={
                                            <Button
                                                className="cursor-pointer"
                                                variant="secondary"
                                            />
                                        }
                                    >
                                        Cancel
                                    </DialogClose>
                                    <Button
                                        className="cursor-pointer"
                                        variant="destructive"
                                        onClick={deleteCategory}
                                        disabled={
                                            processing ||
                                            subcategories.length > 0 ||
                                            category.transactions_count > 0
                                        }
                                    >
                                        {processing && <Spinner />}
                                        Delete category
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <dl className="grid gap-4 border p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Income</dt>
                        <dd className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                            {formatSignedCurrency(Number(category.totals.income), true)}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt className="text-sm text-muted-foreground">Expense</dt>
                        <dd className="font-medium text-destructive tabular-nums">
                            {formatSignedCurrency(Number(category.totals.expense), false)}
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
            </div>
        </AppLayout>
    );
};

export default ShowCategory;
