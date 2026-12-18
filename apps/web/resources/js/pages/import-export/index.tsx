import type { ComponentProps } from "react";

import { useState } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { ExportForm } from "@/components/screens/import-export/export-form";
import { ImportForm } from "@/components/screens/import-export/import-form";
import { TabsInput } from "@/components/forms/tabs-input";

type TTab = "import" | "export";

const ImportExport = ({
    accounts,
    categories,
    tags,
    dateFormats,
    maxRows,
}: {
    accounts: ComponentProps<typeof ImportForm>["accounts"];
    categories: ComponentProps<typeof ExportForm>["categories"];
    tags: ComponentProps<typeof ExportForm>["tags"];
    dateFormats: ComponentProps<typeof ImportForm>["dateFormats"];
    maxRows: ComponentProps<typeof ImportForm>["maxRows"];
}) => {
    const [tab, setTab] = useState<TTab>("import");

    return (
        <AppLayout
            title="Import & export"
            size="narrow"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Import & export", href: route("import-export.index") },
            ]}
        >
            <PageHeader
                title="Import & export"
                description="Bring transactions in from a CSV file, or download them as one"
            />

            <TabsInput<TTab>
                label="Import or export"
                hideLabel
                listClassName="w-full"
                options={[
                    { value: "import", label: "Import" },
                    { value: "export", label: "Export" },
                ]}
                value={tab}
                onChange={setTab}
            />

            {tab === "import" ? (
                <ImportForm accounts={accounts} dateFormats={dateFormats} maxRows={maxRows} />
            ) : (
                <ExportForm accounts={accounts} categories={categories} tags={tags} />
            )}
        </AppLayout>
    );
};

export default ImportExport;
