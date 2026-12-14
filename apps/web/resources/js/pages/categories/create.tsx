import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { CategoryForm } from "@/components/screens/categories/category-form";

const CreateCategory = ({
    parents,
    parentId,
}: {
    parents: ComponentProps<typeof CategoryForm>["parents"];
    parentId: ComponentProps<typeof CategoryForm>["parentId"];
}) => {
    return (
        <AppLayout
            title="New category"
            breadcrumbs={[
                { title: "Categories", href: route("categories.index") },
                { title: "New category", href: route("categories.create") },
            ]}
        >
            <div className="flex max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">New category</h1>
                    <p className="text-sm text-muted-foreground">
                        Add a category or a subcategory under an existing one
                    </p>
                </div>

                <CategoryForm parents={parents} parentId={parentId} />
            </div>
        </AppLayout>
    );
};

export default CreateCategory;
