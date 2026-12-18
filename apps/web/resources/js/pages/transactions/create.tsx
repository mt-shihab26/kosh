import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TransactionForm } from "@/components/screens/transactions/form";

const CreateTransaction = ({
    types,
    accounts,
    categories,
    tags,
    accountId,
}: {
    types: ComponentProps<typeof TransactionForm>["types"];
    accounts: ComponentProps<typeof TransactionForm>["accounts"];
    categories: ComponentProps<typeof TransactionForm>["categories"];
    tags: ComponentProps<typeof TransactionForm>["tags"];
    accountId: ComponentProps<typeof TransactionForm>["accountId"];
}) => {
    return (
        <AppLayout
            title="New transaction"
            size="narrow"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "New transaction", href: route("transactions.create") },
            ]}
        >
            <div>
                <h1 className="sr-only">New transaction</h1>
                <p className="text-sm text-muted-foreground">
                    Record income, an expense or a transfer between accounts
                </p>
            </div>

            {accounts.length === 0 ? (
                <p className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Add an account before recording transactions
                </p>
            ) : (
                <TransactionForm
                    types={types}
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                    accountId={accountId}
                />
            )}
        </AppLayout>
    );
};

export default CreateTransaction;
