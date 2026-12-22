import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { ImportForm } from "@/components/screens/tracking/imports/import-form";

const Import = ({
    accounts,
    dateFormats,
    maxRows,
}: {
    accounts: ComponentProps<typeof ImportForm>["accounts"];
    dateFormats: ComponentProps<typeof ImportForm>["dateFormats"];
    maxRows: ComponentProps<typeof ImportForm>["maxRows"];
}) => {
    return (
        <AppLayout
            title="Import"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Import", href: route("imports.index") },
            ]}
        >
            <PageHeader title="Import" description="Bring transactions in from a CSV file" />

            <ImportForm accounts={accounts} dateFormats={dateFormats} maxRows={maxRows} />
        </AppLayout>
    );
};

export default Import;
