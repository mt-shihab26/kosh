import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { RecurringTransactionForm } from "@/components/screens/tracking/recurring-transactions/form";

type TFormProps = ComponentProps<typeof RecurringTransactionForm>;

const CreateRecurringTransaction = ({
    types,
    frequencies,
    accounts,
    categories,
    accountId,
    template,
}: {
    types: TFormProps["types"];
    frequencies: TFormProps["frequencies"];
    accounts: TFormProps["accounts"];
    categories: TFormProps["categories"];
    accountId: TFormProps["accountId"];
    template: TFormProps["template"];
}) => {
    return (
        <AppLayout
            title="New recurring transaction"
            breadcrumbs={[
                { title: "Transactions", href: route("transactions.index") },
                { title: "Recurring", href: route("recurring-transactions.index") },
                { title: "New", href: route("recurring-transactions.create") },
            ]}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div>
                    <h1 className="sr-only">New recurring transaction</h1>
                    <p className="hidden text-sm text-muted-foreground sm:block">
                        Rent, salary or a subscription that comes around on a schedule
                    </p>
                </div>

                {accounts.length === 0 ? (
                    <p className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                        Add an account before adding recurring transactions
                    </p>
                ) : (
                    <RecurringTransactionForm
                        types={types}
                        frequencies={frequencies}
                        accounts={accounts}
                        categories={categories}
                        accountId={accountId}
                        template={template}
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default CreateRecurringTransaction;
