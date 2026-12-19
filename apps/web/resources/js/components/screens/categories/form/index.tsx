import type { TColor, TIcon } from "@/types/enums";
import type { TCategory, TFile } from "@/types/models";

import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { AppearanceInput } from "@/components/forms/appearance-input";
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
    category?: TCategory & { logo: TFile | null };
    parents: (Pick<TCategory, "id" | "name" | "category_id" | "color" | "icon"> & {
        logo: TFile | null;
    })[];
    parentId?: string | null;
}) => {
    const isMobile = useIsMobile();
    const { data, setData, transform, post, processing, errors } = useForm({
        category_id: category?.category_id ?? parentId ?? "",
        name: category?.name ?? "",
        color: category?.color ?? (null as TColor | null),
        icon: category?.icon ?? (null as TIcon | null),
        logo: null as File | null,
        remove_logo: false,
        description: category?.description ?? "",
        archived: category ? category.archived_at !== null : false,
    });

    transform((data) => ({
        ...data,
        category_id: data.category_id || null,
        ...(category && { _method: "patch" }),
    }));

    const submit = (): void => {
        post(category ? route("categories.update", category.id) : route("categories.store"), {
            forceFormData: true,
        });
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
                autoFocus={!isMobile}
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
                    color: parent.color,
                    icon: parent.icon,
                    logo: parent.logo?.url ?? null,
                }))}
                value={data.category_id}
                onChange={(value) => setData("category_id", value)}
                error={errors.category_id}
            />

            <AppearanceInput
                label="Appearance"
                fallback="tag"
                storedLogo={category?.logo?.url ?? null}
                value={{
                    color: data.color,
                    icon: data.icon,
                    logo: data.logo,
                    remove_logo: data.remove_logo,
                }}
                onChange={(value) => setData({ ...data, ...value })}
                error={errors.color ?? errors.icon ?? errors.logo}
            />

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="e.g. Weekly bazar and supermarket runs"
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

            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex items-center gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0">
                <Button
                    className="flex-1 cursor-pointer sm:flex-none"
                    type="submit"
                    disabled={processing}
                >
                    {processing && <Spinner />}
                    {category ? "Save changes" : "Create category"}
                </Button>
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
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
