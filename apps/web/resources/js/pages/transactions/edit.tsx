import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TransactionForm } from "@/components/screens/transactions/form";

const EditTransaction = ({
    transaction,
    types,
    accounts,
    categories,
}: {
    transaction: NonNullable<ComponentProps<typeof TransactionForm>["transaction"]>;
    types: ComponentProps<typeof TransactionForm>["types"];
    accounts: ComponentProps<typeof TransactionForm>["accounts"];
    categories: ComponentProps<typeof TransactionForm>["categories"];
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
            <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Edit transaction</h1>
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
                />
            </div>
        </AppLayout>
    );
};

export default EditTransaction;
