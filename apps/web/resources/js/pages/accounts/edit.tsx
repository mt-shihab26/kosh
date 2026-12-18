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
            breadcrumbs={[
                { title: "Accounts", href: route("accounts.index") },
                { title: account.name, href: route("accounts.show", account.id) },
                { title: `Edit ${account.name}`, href: route("accounts.edit", account.id) },
            ]}
        >
            <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Edit account</h1>
                    <p className="text-sm text-muted-foreground">Update {account.name}</p>
                </div>

                <AccountForm account={account} types={types} currencies={currencies} />
            </div>
        </AppLayout>
    );
};

export default EditAccount;
