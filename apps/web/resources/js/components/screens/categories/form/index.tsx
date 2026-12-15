import type { TCategory } from "@/types/models";

import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { CategoryInput } from "@/components/forms/category-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const CategoryForm = ({
    category,
    parents,
    parentId,
}: {
    category?: TCategory;
    parents: Pick<TCategory, "id" | "name" | "category_id">[];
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
            <TextInput
                label="Name"
                name="name"
                value={data.name}
                onChange={(value) => setData("name", value)}
                error={errors.name}
                required
                autoFocus
                placeholder="e.g. Groceries, Rent"
            />

            <CategoryInput
                id="category_id"
                label="Parent category"
                emptyLabel="None (top-level)"
                categories={parents.map((parent) => ({
                    value: parent.id,
                    name: parent.name,
                    parent: parent.category_id,
                }))}
                value={data.category_id}
                onChange={(value) => setData("category_id", value)}
                error={errors.category_id}
            />

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="Optional"
            />

            {category && (
                <CheckboxInput
                    label="Archived"
                    name="archived"
                    checked={data.archived}
                    onChange={(checked) => setData("archived", checked)}
                    error={errors.archived}
                />
            )}

            <div className="flex items-center gap-3">
                <Button className="cursor-pointer" type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    {category ? "Save changes" : "Create category"}
                </Button>
                <Button
                    className="cursor-pointer"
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
