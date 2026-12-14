import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { TCategory } from "@/types/models";
import type { TCategoryOption } from "@/types/options";

import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

export const CategoryForm = ({
    category,
    parents,
}: {
    category?: TCategory & { categories_count: number };
    parents: TCategoryOption[];
}) => {
    const { data, setData, transform, post, patch, processing, errors } = useForm({
        category_id: category?.category_id ?? "",
        name: category?.name ?? "",
        description: category?.description ?? "",
        archived: category ? category.archived_at !== null : false,
    });

    transform((data) => ({ ...data, category_id: data.category_id || null }));

    const hasSubcategories = (category?.categories_count ?? 0) > 0;
    const parentOptions = [{ value: "", label: "None (top-level)" }, ...parents];

    const submit = (): void => {
        if (category) {
            patch(route("categories.update", category.id));

            return;
        }

        post(route("categories.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                    id="name"
                    name="name"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    required
                    autoFocus
                    placeholder="e.g. Groceries, Rent"
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label id="category_id-label">Parent category</Label>
                <Select
                    items={parentOptions}
                    value={data.category_id}
                    onValueChange={(value) => setData("category_id", value ?? "")}
                    disabled={hasSubcategories}
                >
                    <SelectTrigger
                        aria-labelledby="category_id-label"
                        aria-invalid={errors.category_id ? true : undefined}
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {parentOptions.map((option) => (
                            <SelectItem key={option.value || "none"} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {hasSubcategories && (
                    <p className="text-sm text-muted-foreground">
                        This category has subcategories, so it stays top-level
                    </p>
                )}
                <InputError message={errors.category_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    name="description"
                    value={data.description}
                    onChange={(e) => setData("description", e.target.value)}
                    placeholder="Optional"
                />
                <InputError message={errors.description} />
            </div>

            {category && (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id="archived"
                        name="archived"
                        checked={data.archived}
                        onCheckedChange={(checked) => setData("archived", checked)}
                    />
                    <Label htmlFor="archived">Archived</Label>
                </div>
            )}

            <div className="flex items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    {category ? "Save changes" : "Create category"}
                </Button>
                <Button
                    variant="ghost"
                    nativeButton={false}
                    render={
                        <Link
                            href={
                                category
                                    ? route("categories.show", category.id)
                                    : route("categories.index")
                            }
                        />
                    }
                >
                    Cancel
                </Button>
            </div>
        </Form>
    );
};
