import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { AccountForm } from "@/components/screens/settings/accounts/form";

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
            <div>
                <h1 className="sr-only">New account</h1>
                <p className="text-sm text-muted-foreground">
                    Add a cash, bank, MFS, credit card or loan account
                </p>
            </div>

            <AccountForm types={types} currencies={currencies} />
        </AppLayout>
    );
};

export default CreateAccount;
