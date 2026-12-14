import type { TAccountType } from "@/types/enums";
import type { TAccount } from "@/types/models";
import type { TAccountTypeOption } from "@/types/options";

import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

export const AccountForm = ({
    account,
    types,
}: {
    account?: TAccount;
    types: TAccountTypeOption[];
}) => {
    const { data, setData, post, patch, processing, errors } = useForm({
        name: account?.name ?? "",
        type: account?.type ?? types[0]?.value ?? "cash",
        description: account?.description ?? "",
        archived: account ? account.archived_at !== null : false,
    });

    const submit = (): void => {
        if (account) {
            patch(route("accounts.update", account.id));

            return;
        }

        post(route("accounts.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                    id="name"
                    name="name"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    required
                    autoFocus
                    placeholder="e.g. bKash, DBBL Savings"
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <NativeSelect
                    id="type"
                    name="type"
                    className="w-full"
                    value={data.type}
                    onChange={(e) => setData("type", e.target.value as TAccountType)}
                >
                    {types.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </NativeSelect>
                <InputError message={errors.type} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    name="description"
                    value={data.description}
                    onChange={(e) => setData("description", e.target.value)}
                    placeholder="Optional"
                />
                <InputError message={errors.description} />
            </div>

            {account && (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id="archived"
                        name="archived"
                        checked={data.archived}
                        onCheckedChange={(checked) => setData("archived", checked)}
                    />
                    <Label htmlFor="archived">Archived</Label>
                </div>
            )}

            <div className="flex items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    {account ? "Save changes" : "Create account"}
                </Button>
                <Button
                    variant="ghost"
                    nativeButton={false}
                    render={
                        <Link
                            href={
                                account
                                    ? route("accounts.show", account.id)
                                    : route("accounts.index")
                            }
                        />
                    }
                >
                    Cancel
                </Button>
            </div>
        </Form>
    );
};
