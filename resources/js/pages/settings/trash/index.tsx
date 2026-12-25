import { router } from "@inertiajs/react";
import { useState } from "react";

import { RiArrowGoBackLine, RiDeleteBin2Line, RiDeleteBinLine } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { DateTime } from "@/components/elements/date-time";
import { DeleteDialog } from "@/components/elements/delete-dialog";
import { EmptyState } from "@/components/elements/empty-state";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Button } from "@/components/ui/button";

type TTrashItem = { id: string; title: string; detail: string; deleted_at: string };

type TTrashGroup = { kind: string; title: string; items: TTrashItem[] };

const Trash = ({ groups }: { groups: TTrashGroup[] }) => {
    const [forgetting, setForgetting] = useState<{ kind: string; item: TTrashItem } | null>(null);

    const filled = groups.filter((group) => group.items.length > 0);

    return (
        <AppLayout title="Trash" breadcrumbs={[{ title: "Trash", href: route("trash.index") }]}>
            <SettingsLayout>
                <h1 className="sr-only">Trash</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Trash"
                        description="What you deleted. Restore it to bring it back as it was, or delete it forever."
                    />

                    {filled.length === 0 && (
                        <EmptyState
                            icon={RiDeleteBinLine}
                            title="Trash is empty"
                            description="Deleted transactions, accounts, categories, tags, budgets and recurring transactions show up here."
                        />
                    )}

                    {filled.map((group) => (
                        <section key={group.kind} className="space-y-2">
                            <h2 className="text-sm font-medium text-muted-foreground">
                                {group.title}
                            </h2>
                            <div className="flex flex-col divide-y border">
                                {group.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 flex-col gap-1">
                                            <span className="truncate text-sm font-medium">
                                                {item.title}
                                            </span>
                                            {item.detail && (
                                                <span className="truncate text-xs text-muted-foreground">
                                                    {item.detail}
                                                </span>
                                            )}
                                            <span className="text-xs text-muted-foreground">
                                                Deleted <DateTime value={item.deleted_at} />
                                            </span>
                                        </div>
                                        <div className="flex shrink-0 flex-wrap gap-2">
                                            <Button
                                                className="cursor-pointer"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    router.post(
                                                        route("trash.restore", [
                                                            group.kind,
                                                            item.id,
                                                        ]),
                                                        {},
                                                        { preserveScroll: true },
                                                    )
                                                }
                                            >
                                                <RiArrowGoBackLine className="size-4" />
                                                Restore
                                            </Button>
                                            <Button
                                                className="cursor-pointer"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    setForgetting({ kind: group.kind, item })
                                                }
                                            >
                                                <RiDeleteBin2Line className="size-4" />
                                                Delete forever
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}

                    {forgetting && (
                        <DeleteDialog
                            title="Delete forever?"
                            description={`"${forgetting.item.title}" and its attachments will be deleted for good. This cannot be undone.`}
                            action="Delete forever"
                            url={route("trash.destroy", [forgetting.kind, forgetting.item.id])}
                            open
                            onOpenChange={(open) => !open && setForgetting(null)}
                        />
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Trash;
