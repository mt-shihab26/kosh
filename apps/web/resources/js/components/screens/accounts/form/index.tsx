import type { TAccountType, TColor, TCurrency, TIcon } from "@/types/enums";
import type { TAccount, TFile } from "@/types/models";
import type { TAccountTypeOption, TCurrencyOption } from "@/types/options";

import { useState } from "react";
import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { ColorInput } from "@/components/forms/color-input";
import { IconInput } from "@/components/forms/icon-input";
import { LogoInput } from "@/components/forms/logo-input";
import { RadioInput } from "@/components/forms/radio-input";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const AccountForm = ({
    account,
    types,
    currencies,
}: {
    account?: TAccount & { logo: TFile | null };
    types: TAccountTypeOption[];
    currencies: TCurrencyOption[];
}) => {
    const [avatar, setAvatar] = useState<"icon" | "logo">(account?.logo ? "logo" : "icon");

    const { data, setData, transform, post, processing, errors } = useForm({
        name: account?.name ?? "",
        color: account?.color ?? (null as TColor | null),
        icon: account?.icon ?? (null as TIcon | null),
        logo: null as File | null,
        remove_logo: false,
        type: account?.type ?? types[0]?.value ?? "cash",
        opening_balance: account?.opening_balance ?? "0",
        currency: account?.currency ?? ("BDT" as TCurrency),
        description: account?.description ?? "",
        archived: account ? account.archived_at !== null : false,
    });

    transform((data) => ({
        ...data,
        ...(avatar === "icon"
            ? { logo: null, remove_logo: Boolean(account?.logo) }
            : { icon: null }),
        ...(account && { _method: "patch" }),
    }));

    const submit = (): void => {
        post(account ? route("accounts.update", account.id) : route("accounts.store"), {
            forceFormData: true,
        });
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <TextInput
                label="Name"
                name="name"
                value={data.name}
                onChange={(value) => setData("name", value)}
                error={errors.name}
                required
                autoFocus
                placeholder="e.g. bKash, DBBL Savings"
            />

            <RadioInput<TAccountType>
                label="Type"
                name="type"
                options={types}
                value={data.type}
                onChange={(value) => setData("type", value)}
                error={errors.type}
            />

            <div className="grid gap-6 sm:grid-cols-2">
                <TextInput
                    label="Opening balance"
                    name="opening_balance"
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    value={data.opening_balance}
                    onChange={(value) => setData("opening_balance", value)}
                    error={errors.opening_balance}
                    required
                    placeholder="0.00"
                />

                <SelectInput<TCurrency>
                    label="Currency"
                    name="currency"
                    options={currencies}
                    value={data.currency}
                    onChange={(value) => setData("currency", value)}
                    error={errors.currency}
                />
            </div>

            <ColorInput
                label="Color"
                value={data.color}
                onChange={(value) => setData("color", value)}
                error={errors.color}
            />

            <RadioInput<"icon" | "logo">
                label="Show"
                name="avatar"
                options={[
                    { value: "icon", label: "Icon" },
                    { value: "logo", label: "Logo" },
                ]}
                value={avatar}
                onChange={setAvatar}
            />

            {avatar === "icon" ? (
                <IconInput
                    label="Icon"
                    color={data.color}
                    fallback="wallet"
                    value={data.icon}
                    onChange={(value) => setData("icon", value)}
                    error={errors.icon}
                />
            ) : (
                <LogoInput
                    label="Logo"
                    color={data.color}
                    icon={null}
                    fallback="wallet"
                    logo={account?.logo?.url ?? null}
                    file={data.logo}
                    isRemoved={data.remove_logo}
                    onChange={(file) => setData({ ...data, logo: file, remove_logo: false })}
                    onRemove={() => setData({ ...data, logo: null, remove_logo: true })}
                    error={errors.logo}
                />
            )}

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="Optional"
            />

            {account && (
                <CheckboxInput
                    label="Archived"
                    name="archived"
                    checked={data.archived}
                    onChange={(checked) => setData("archived", checked)}
                    error={errors.archived}
                />
            )}

            <div className="flex items-center gap-3">
                <Button className="cursor-pointer" type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    {account ? "Save changes" : "Create account"}
                </Button>
                <Button
                    className="cursor-pointer"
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
