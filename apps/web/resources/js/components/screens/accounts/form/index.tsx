import type { TAccountType, TColor, TCurrency, TIcon } from "@/types/enums";
import type { TAccount, TFile } from "@/types/models";
import type { TAccountTypeOption, TCurrencyOption } from "@/types/options";

import { useForm, usePage } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { Link } from "@inertiajs/react";
import { isLiability } from "@/components/elements/account-balance";
import { Form } from "@/components/forms/form";
import { AppearanceInput } from "@/components/forms/appearance-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { TabsInput } from "@/components/forms/tabs-input";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { AmountInput } from "@/components/forms/amount-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const negate = (value: string): string =>
    value.startsWith("-") ? value.slice(1) : Number(value) === 0 ? value : `-${value}`;

export const AccountForm = ({
    account,
    types,
    currencies,
    currencyLocked = false,
}: {
    account?: TAccount & { logo: TFile | null };
    types: TAccountTypeOption[];
    currencies: TCurrencyOption[];
    currencyLocked?: boolean;
}) => {
    const defaultCurrency = usePage().props.shared.auth.user.currency;
    const isMobile = useIsMobile();
    const { data, setData, transform, post, processing, errors } = useForm({
        name: account?.name ?? "",
        color: account?.color ?? (null as TColor | null),
        icon: account?.icon ?? (null as TIcon | null),
        logo: null as File | null,
        remove_logo: false,
        type: account?.type ?? types[0]?.value ?? "cash",
        opening_balance:
            account && isLiability(account.type)
                ? negate(account.opening_balance)
                : (account?.opening_balance ?? "0"),
        currency: account?.currency ?? defaultCurrency,
        description: account?.description ?? "",
        archived: account ? account.archived_at !== null : false,
    });

    transform((data) => ({
        ...data,
        opening_balance: isLiability(data.type)
            ? negate(data.opening_balance)
            : data.opening_balance,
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
                autoFocus={!isMobile}
                placeholder="e.g. bKash, DBBL Savings"
            />

            <TabsInput<TAccountType>
                label="Type"
                name="type"
                listClassName="h-auto flex-wrap justify-start"
                options={types}
                value={data.type}
                onChange={(value) => setData("type", value)}
                error={errors.type}
            />

            <div className="grid gap-6 sm:grid-cols-2">
                <AmountInput
                    label={isLiability(data.type) ? "Amount owed" : "Opening balance"}
                    name="opening_balance"
                    allowNegative={!isLiability(data.type)}
                    currency={data.currency}
                    value={data.opening_balance}
                    onChange={(value) => setData("opening_balance", value)}
                    error={errors.opening_balance}
                    required
                    placeholder="e.g. 5,000.00"
                />

                <SelectInput<TCurrency>
                    label="Currency"
                    name="currency"
                    options={
                        currencyLocked
                            ? currencies.filter((currency) => currency.value === account?.currency)
                            : currencies
                    }
                    value={data.currency}
                    onChange={(value) => setData("currency", value)}
                    error={errors.currency}
                />
            </div>

            <AppearanceInput
                label="Appearance"
                fallback="wallet"
                storedLogo={account?.logo?.url ?? null}
                value={{
                    color: data.color,
                    icon: data.icon,
                    logo: data.logo,
                    remove_logo: data.remove_logo,
                }}
                onChange={(value) => setData({ ...data, ...value })}
                error={errors.color ?? errors.icon ?? errors.logo}
            />

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="e.g. Salary account for daily spending"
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

            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex items-center gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0">
                <Button
                    className="flex-1 cursor-pointer sm:flex-none"
                    type="submit"
                    disabled={processing}
                >
                    {processing && <Spinner />}
                    {account ? "Save changes" : "Create account"}
                </Button>
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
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
