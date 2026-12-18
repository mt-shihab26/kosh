import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { AccountForm } from "@/components/screens/accounts/form";

const EditAccount = ({
    account,
    types,
    currencies,
}: {
    account: NonNullable<ComponentProps<typeof AccountForm>["account"]>;
    types: ComponentProps<typeof AccountForm>["types"];
    currencies: ComponentProps<typeof AccountForm>["currencies"];
}) => {
    return (
        <AppLayout
            title={`Edit ${account.name}`}
            size="narrow"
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

            <AccountForm account={account} types={types} currencies={currencies} />
        </AppLayout>
    );
};

export default EditAccount;
