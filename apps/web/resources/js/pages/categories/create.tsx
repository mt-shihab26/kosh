import type { TCategory } from "@/types/models";
import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { CategoryForm } from "@/components/screens/categories/form";

const CreateCategory = ({
    parents,
    parentId,
    ancestors,
}: {
    parents: ComponentProps<typeof CategoryForm>["parents"];
    parentId: ComponentProps<typeof CategoryForm>["parentId"];
    ancestors: Pick<TCategory, "id" | "name">[];
}) => {
    return (
        <AppLayout
            title="New category"
            size="narrow"
            breadcrumbs={[
                { title: "Categories", href: route("categories.index") },
                ...ancestors.toReversed().map((ancestor) => ({
                    title: ancestor.name,
                    href: route("categories.show", ancestor.id),
                })),
                {
                    title: "New category",
                    href: route("categories.create", parentId ? { category: parentId } : {}),
                },
            ]}
        >
            <div>
                <h1 className="sr-only">New category</h1>
                <p className="text-sm text-muted-foreground">
                    Add a category or a subcategory under an existing one
                </p>
            </div>

            <CategoryForm parents={parents} parentId={parentId} />
        </AppLayout>
    );
};

export default CreateCategory;
