import type { TCategory } from "@/types/models";
import type { ComponentProps } from "react";

import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ParentSelect } from "./parent-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

export const CategoryForm = ({
    category,
    parents,
    parentId,
}: {
    category?: TCategory;
    parents: ComponentProps<typeof ParentSelect>["categories"];
    parentId?: string | null;
}) => {
    const { data, setData, transform, post, patch, processing, errors } = useForm({
        category_id: category?.category_id ?? parentId ?? "",
        name: category?.name ?? "",
        description: category?.description ?? "",
        archived: category ? category.archived_at !== null : false,
    });

    transform((data) => ({ ...data, category_id: data.category_id || null }));

    const submit = (): void => {
        if (category) {
            patch(route("categories.update", category.id));

            return;
        }

        post(route("categories.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <div className="grid gap-1">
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

            <div className="grid gap-1">
                <ParentSelect
                    value={data.category_id}
                    categories={parents}
                    invalid={Boolean(errors.category_id)}
                    onChange={(value) => setData("category_id", value)}
                />
                <InputError message={errors.category_id} />
            </div>

            <div className="grid gap-1">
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
