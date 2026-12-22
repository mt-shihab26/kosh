import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { ExportForm } from "@/components/screens/tracking/exports/export-form";

const Export = ({
    accounts,
    categories,
    tags,
}: {
    accounts: ComponentProps<typeof ExportForm>["accounts"];
    categories: ComponentProps<typeof ExportForm>["categories"];
    tags: ComponentProps<typeof ExportForm>["tags"];
}) => {
    return (
        <AppLayout
            title="Export"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Export", href: route("exports.index") },
            ]}
        >
            <PageHeader title="Export" description="Download your transactions as a CSV file" />

            <ExportForm accounts={accounts} categories={categories} tags={tags} />
        </AppLayout>
    );
};

export default Export;
