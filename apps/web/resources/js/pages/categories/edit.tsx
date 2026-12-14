import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { CategoryForm } from "@/components/screens/categories/category-form";

const EditCategory = ({
    category,
    parents,
}: {
    category: NonNullable<ComponentProps<typeof CategoryForm>["category"]>;
    parents: ComponentProps<typeof CategoryForm>["parents"];
}) => {
    return (
        <AppLayout
            title={`Edit ${category.name}`}
            breadcrumbs={[
                { title: "Categories", href: route("categories.index") },
                { title: category.name, href: route("categories.show", category.id) },
                { title: "Edit", href: route("categories.edit", category.id) },
            ]}
        >
            <div className="flex max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Edit category</h1>
                    <p className="text-sm text-muted-foreground">Update {category.name}</p>
                </div>

                <CategoryForm category={category} parents={parents} />
            </div>
        </AppLayout>
    );
};

export default EditCategory;
