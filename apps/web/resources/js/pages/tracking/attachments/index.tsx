import type { ComponentProps } from "react";

import { RiAttachment2 } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { Filters } from "@/components/screens/tracking/attachments/filters";
import { AttachmentRow } from "@/components/screens/tracking/attachments/row";
import { EmptyState } from "@/components/elements/empty-state";
import { PageHeader } from "@/components/elements/page-header";
import { PageLinks } from "@/components/elements/page-links";

const Attachments = ({
    attachments,
    tags,
    defaults,
    filters,
}: {
    attachments: ComponentProps<typeof PageLinks>["paginator"] & {
        data: ComponentProps<typeof AttachmentRow>["attachment"][];
        last_page: number;
    };
    tags: ComponentProps<typeof Filters>["tags"];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const isFiltered =
        filters.search !== defaults.search ||
        filters.kind !== defaults.kind ||
        filters.tag_id !== defaults.tag_id;

    return (
        <AppLayout
            title="Attachments"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Attachments", href: route("attachments.index") },
            ]}
        >
            <PageHeader
                title="Attachments"
                count={attachments.total}
                description="Receipts and files attached to your transactions"
            />

            <Filters filters={filters} defaults={defaults} tags={tags} />

            {attachments.data.length === 0 ? (
                <EmptyState
                    icon={RiAttachment2}
                    title={isFiltered ? "No attachments match your filters" : "No attachments yet"}
                    description={
                        isFiltered
                            ? "Try a different search or clear the filters"
                            : "Attach receipts and other files when you add or edit a transaction"
                    }
                    action={
                        isFiltered
                            ? { label: "Clear filters", href: route("attachments.index") }
                            : undefined
                    }
                />
            ) : (
                <ul className="flex flex-col divide-y border">
                    {attachments.data.map((attachment) => (
                        <AttachmentRow key={attachment.id} attachment={attachment} />
                    ))}
                </ul>
            )}

            {attachments.last_page > 1 && <PageLinks paginator={attachments} />}
        </AppLayout>
    );
};

export default Attachments;
