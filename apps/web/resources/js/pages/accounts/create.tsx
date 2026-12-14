import type { TAccountTypeOption } from "@/types/options";

import { AppLayout } from "@/layouts/app-layout";
import { AccountForm } from "@/components/screens/accounts/account-form";

const CreateAccount = ({ types }: { types: TAccountTypeOption[] }) => {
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

                <AccountForm types={types} />
            </div>
        </AppLayout>
    );
};

export default CreateAccount;
