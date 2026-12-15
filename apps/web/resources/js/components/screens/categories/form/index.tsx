import type { TColor, TIcon } from "@/types/enums";
import type { TCategory, TFile } from "@/types/models";

import { useState } from "react";
import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { CategoryInput } from "@/components/forms/category-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { ColorInput } from "@/components/forms/color-input";
import { IconInput } from "@/components/forms/icon-input";
import { LogoInput } from "@/components/forms/logo-input";
import { RadioInput } from "@/components/forms/radio-input";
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
    const [avatar, setAvatar] = useState<"icon" | "logo">(category?.logo ? "logo" : "icon");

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
        ...(avatar === "icon"
            ? { logo: null, remove_logo: Boolean(category?.logo) }
            : { icon: null }),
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
                    color: parent.color,
                    icon: parent.icon,
                    logo: parent.logo?.url ?? null,
                }))}
                value={data.category_id}
                onChange={(value) => setData("category_id", value)}
                error={errors.category_id}
            />

            <ColorInput
                label="Color"
                value={data.color}
                onChange={(value) => setData("color", value)}
                error={errors.color}
            />

            <RadioInput<"icon" | "logo">
                label="Show"
                name="avatar"
                options={[
                    { value: "icon", label: "Icon" },
                    { value: "logo", label: "Logo" },
                ]}
                value={avatar}
                onChange={setAvatar}
            />

            {avatar === "icon" ? (
                <IconInput
                    label="Icon"
                    color={data.color}
                    fallback="tag"
                    value={data.icon}
                    onChange={(value) => setData("icon", value)}
                    error={errors.icon}
                />
            ) : (
                <LogoInput
                    label="Logo"
                    color={data.color}
                    icon={null}
                    fallback="tag"
                    logo={category?.logo?.url ?? null}
                    file={data.logo}
                    isRemoved={data.remove_logo}
                    onChange={(file) => setData({ ...data, logo: file, remove_logo: false })}
                    onRemove={() => setData({ ...data, logo: null, remove_logo: true })}
                    error={errors.logo}
                />
            )}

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
