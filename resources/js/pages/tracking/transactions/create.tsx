import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { TransactionForm } from "@/components/screens/tracking/transactions/form";

const CreateTransaction = ({
    types,
    accounts,
    categories,
    tags,
    accountId,
    topCategories,
    suggestions,
    template,
    rates,
    attachmentLimits,
}: {
    types: ComponentProps<typeof TransactionForm>["types"];
    accounts: ComponentProps<typeof TransactionForm>["accounts"];
    categories: ComponentProps<typeof TransactionForm>["categories"];
    tags: ComponentProps<typeof TransactionForm>["tags"];
    accountId: ComponentProps<typeof TransactionForm>["accountId"];
    topCategories: ComponentProps<typeof TransactionForm>["topCategories"];
    suggestions: ComponentProps<typeof TransactionForm>["suggestions"];
    template: ComponentProps<typeof TransactionForm>["template"];
    rates: ComponentProps<typeof TransactionForm>["rates"];
    attachmentLimits: ComponentProps<typeof TransactionForm>["attachmentLimits"];
}) => {
    return (
        <AppLayout
            title="New transaction"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "New transaction", href: route("transactions.create") },
            ]}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div>
                    <h1 className="sr-only">New transaction</h1>
                    <p className="hidden text-sm text-muted-foreground sm:block">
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
                        topCategories={topCategories}
                        suggestions={suggestions}
                        template={template}
                        rates={rates}
                        attachmentLimits={attachmentLimits}
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default CreateTransaction;
