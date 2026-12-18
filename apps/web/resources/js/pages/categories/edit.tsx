import type { TCategory } from "@/types/models";
import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { CategoryForm } from "@/components/screens/categories/form";

const EditCategory = ({
    category,
    ancestors,
    parents,
}: {
    category: NonNullable<ComponentProps<typeof CategoryForm>["category"]>;
    ancestors: Pick<TCategory, "id" | "name">[];
    parents: ComponentProps<typeof CategoryForm>["parents"];
}) => {
    return (
        <AppLayout
            title={`Edit ${category.name}`}
            size="narrow"
            breadcrumbs={[
                { title: "Categories", href: route("categories.index") },
                ...ancestors.toReversed().map((ancestor) => ({
                    title: ancestor.name,
                    href: route("categories.show", ancestor.id),
                })),
                { title: category.name, href: route("categories.show", category.id) },
                { title: `Edit ${category.name}`, href: route("categories.edit", category.id) },
            ]}
        >
            <div>
                <h1 className="sr-only">Edit category</h1>
                <p className="text-sm text-muted-foreground">Update {category.name}</p>
            </div>

            <CategoryForm category={category} parents={parents} />
        </AppLayout>
    );
};

export default EditCategory;
