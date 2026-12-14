import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { AccountForm } from "@/components/screens/accounts/form";

const CreateAccount = ({
    types,
    currencies,
}: {
    types: ComponentProps<typeof AccountForm>["types"];
    currencies: ComponentProps<typeof AccountForm>["currencies"];
}) => {
    return (
        <AppLayout
            title="New account"
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: "New account", href: route("accounts.create") },
            ]}
        >
            <div className="flex max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">New account</h1>
                    <p className="text-sm text-muted-foreground">
                        Add a cash, bank or MFS account
                    </p>
                </div>

                <AccountForm types={types} currencies={currencies} />
            </div>
        </AppLayout>
    );
};

export default CreateAccount;
