import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { RecurringTransactionForm } from "@/components/screens/recurring-transactions/form";
import { DeleteDialog } from "@/components/elements/delete-dialog";

type TFormProps = ComponentProps<typeof RecurringTransactionForm>;

const EditRecurringTransaction = ({
    recurringTransaction,
    types,
    frequencies,
    accounts,
    categories,
}: {
    recurringTransaction: NonNullable<TFormProps["recurringTransaction"]>;
    types: TFormProps["types"];
    frequencies: TFormProps["frequencies"];
    accounts: TFormProps["accounts"];
    categories: TFormProps["categories"];
}) => {
    return (
        <AppLayout
            title="Edit recurring transaction"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Recurring", href: route("recurring-transactions.index") },
                {
                    title: recurringTransaction.description ?? "Edit",
                    href: route("recurring-transactions.edit", recurringTransaction.id),
                },
            ]}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <h1 className="sr-only">Edit recurring transaction</h1>
                        <p className="text-sm text-muted-foreground">
                            Changes apply from the next date. Transactions already created stay as
                            they are.
                        </p>
                    </div>
                    <DeleteDialog
                        title="Delete recurring transaction?"
                        description="No more transactions will be created from it. The ones already created stay."
                        action="Delete"
                        url={route("recurring-transactions.destroy", recurringTransaction.id)}
                    />
                </div>

                <RecurringTransactionForm
                    recurringTransaction={recurringTransaction}
                    types={types}
                    frequencies={frequencies}
                    accounts={accounts}
                    categories={categories}
                />
            </div>
        </AppLayout>
    );
};

export default EditRecurringTransaction;
