import { AppLayout } from "@/layouts/app-layout";
import { TagForm } from "@/components/screens/tags/form";

const CreateTag = () => {
    return (
        <AppLayout
            title="New tag"
            size="narrow"
            breadcrumbs={[
                { title: "Tags", href: route("tags.index") },
                { title: "New tag", href: route("tags.create") },
            ]}
        >
            <div>
                <h1 className="sr-only">New tag</h1>
                <p className="text-sm text-muted-foreground">
                    Add a tag to group transactions across categories
                </p>
            </div>

            <TagForm />
        </AppLayout>
    );
};

export default CreateTag;
