import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { TransactionForm } from "@/components/screens/tracking/transactions/form";

const EditTransaction = ({
    transaction,
    types,
    accounts,
    categories,
    tags,
    rates,
    attachmentLimits,
}: {
    transaction: NonNullable<ComponentProps<typeof TransactionForm>["transaction"]>;
    types: ComponentProps<typeof TransactionForm>["types"];
    accounts: ComponentProps<typeof TransactionForm>["accounts"];
    categories: ComponentProps<typeof TransactionForm>["categories"];
    tags: ComponentProps<typeof TransactionForm>["tags"];
    rates: ComponentProps<typeof TransactionForm>["rates"];
    attachmentLimits: ComponentProps<typeof TransactionForm>["attachmentLimits"];
}) => {
    return (
        <AppLayout
            title="Edit transaction"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Transaction", href: route("transactions.show", transaction.id) },
                { title: "Edit transaction", href: route("transactions.edit", transaction.id) },
            ]}
        >
            <div>
                <h1 className="sr-only">Edit transaction</h1>
                <p className="text-sm text-muted-foreground">
                    {transaction.transaction
                        ? "Changes apply to both sides of the transfer"
                        : "Update the amount, date, account or category"}
                </p>
            </div>

            <TransactionForm
                transaction={transaction}
                types={types}
                accounts={accounts}
                categories={categories}
                tags={tags}
                rates={rates}
                attachmentLimits={attachmentLimits}
            />
        </AppLayout>
    );
};

export default EditTransaction;
