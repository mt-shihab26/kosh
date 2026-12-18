import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TagForm } from "@/components/screens/tags/form";

const EditTag = ({ tag }: { tag: NonNullable<ComponentProps<typeof TagForm>["tag"]> }) => {
    return (
        <AppLayout
            title={`Edit ${tag.name}`}
            size="narrow"
            breadcrumbs={[
                { title: "Tags", href: route("tags.index") },
                { title: tag.name, href: route("tags.show", tag.id) },
                { title: `Edit ${tag.name}`, href: route("tags.edit", tag.id) },
            ]}
        >
            <div>
                <h1 className="sr-only">Edit tag</h1>
                <p className="text-sm text-muted-foreground">
                    Update {tag.name}. Every transaction with this tag shows the change.
                </p>
            </div>

            <TagForm tag={tag} />
        </AppLayout>
    );
};

export default EditTag;
