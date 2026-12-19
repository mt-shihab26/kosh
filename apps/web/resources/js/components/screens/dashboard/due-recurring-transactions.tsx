import type { ComponentProps } from "react";

import { useState } from "react";
import { router } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { RiCheckLine } from "@remixicon/react";
import { RecurringTransactionRow } from "@/components/screens/recurring-transactions/row";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const DueRecurringTransactions = ({
    recurringTransactions,
}: {
    recurringTransactions: ComponentProps<typeof RecurringTransactionRow>["recurringTransaction"][];
}) => {
    const [processing, setProcessing] = useState<{ id: string; action: "confirm" | "skip" } | null>(
        null,
    );

    if (recurringTransactions.length === 0) {
        return null;
    }

    const submit = (id: string, action: "confirm" | "skip"): void => {
        router.post(
            route(`recurring-transactions.${action}`, id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing({ id, action }),
                onFinish: () => setProcessing(null),
            },
        );
    };

    return (
        <div className="flex flex-col border border-primary/20">
            <div className="flex items-center justify-between gap-4 border-b border-primary/20 bg-primary/5 p-4 dark:bg-primary/10">
                <span className="truncate text-sm font-medium">
                    Due ({recurringTransactions.length})
                </span>
                <Link
                    href={route("recurring-transactions.index")}
                    className="-my-2 shrink-0 py-2 text-sm whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                >
                    Manage recurring
                </Link>
            </div>

            <div className="flex flex-col divide-y">
                {recurringTransactions.map((recurringTransaction) => (
                    <RecurringTransactionRow
                        key={recurringTransaction.id}
                        recurringTransaction={recurringTransaction}
                        actions={
                            <>
                                <Button
                                    className="flex-1 cursor-pointer sm:flex-none"
                                    variant="outline"
                                    disabled={processing !== null}
                                    onClick={() => submit(recurringTransaction.id, "skip")}
                                >
                                    {processing?.id === recurringTransaction.id &&
                                        processing.action === "skip" && <Spinner />}
                                    Skip
                                </Button>
                                <Button
                                    className="flex-1 cursor-pointer sm:flex-none"
                                    disabled={processing !== null}
                                    onClick={() => submit(recurringTransaction.id, "confirm")}
                                >
                                    {processing?.id === recurringTransaction.id &&
                                    processing.action === "confirm" ? (
                                        <Spinner />
                                    ) : (
                                        <RiCheckLine className="size-4" />
                                    )}
                                    Confirm
                                </Button>
                            </>
                        }
                    />
                ))}
            </div>
        </div>
    );
};
