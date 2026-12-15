import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TransactionForm } from "@/components/screens/transactions/form";

const CreateTransaction = ({
    types,
    accounts,
    categories,
    accountId,
}: {
    types: ComponentProps<typeof TransactionForm>["types"];
    accounts: ComponentProps<typeof TransactionForm>["accounts"];
    categories: ComponentProps<typeof TransactionForm>["categories"];
    accountId: ComponentProps<typeof TransactionForm>["accountId"];
}) => {
    return (
        <AppLayout
            title="New transaction"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "New transaction", href: route("transactions.create") },
            ]}
        >
            <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">New transaction</h1>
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
                        accountId={accountId}
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default CreateTransaction;
