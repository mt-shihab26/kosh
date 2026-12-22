import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { AccountForm } from "@/components/screens/settings/accounts/form";

const EditAccount = ({
    account,
    types,
    currencies,
    currencyLocked,
}: {
    account: NonNullable<ComponentProps<typeof AccountForm>["account"]>;
    types: ComponentProps<typeof AccountForm>["types"];
    currencies: ComponentProps<typeof AccountForm>["currencies"];
    currencyLocked: boolean;
}) => {
    return (
        <AppLayout
            title={`Edit ${account.name}`}
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: account.name, href: route("accounts.show", account.id) },
                { title: `Edit ${account.name}`, href: route("accounts.edit", account.id) },
            ]}
        >
            <div>
                <h1 className="sr-only">Edit account</h1>
                <p className="text-sm text-muted-foreground">Update {account.name}</p>
            </div>

            <AccountForm
                account={account}
                types={types}
                currencies={currencies}
                currencyLocked={currencyLocked}
            />
        </AppLayout>
    );
};

export default EditAccount;
