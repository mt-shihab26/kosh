import type { TTransaction } from "@/types/models";
import type { TAccountOption, TCategoryOption, TTransactionTypeOption } from "@/types/options";

import { useForm } from "@inertiajs/react";
import { formatArchivedLabel, formatDateInput } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { RadioInput } from "@/components/forms/radio-input";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const toSelectOptions = (
    options: (TAccountOption | TCategoryOption)[],
    selected: string[],
): { value: string; label: string }[] => {
    return options
        .filter((option) => !option.archived || selected.includes(option.value))
        .map((option) => ({
            value: option.value,
            label: formatArchivedLabel(option.label, option.archived),
        }));
};

export const TransactionForm = ({
    transaction,
    types,
    accounts,
    categories,
    accountId,
}: {
    transaction?: TTransaction & {
        transaction: Pick<TTransaction, "id" | "account_id" | "type"> | null;
    };
    types: TTransactionTypeOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    accountId?: string | null;
}) => {
    const other = transaction?.transaction ?? null;
    const isIncomingSide = other !== null && transaction?.type === "income";
    const defaultAccountId =
        accountId ?? accounts.find((account) => !account.archived)?.value ?? "";

    const { data, setData, transform, post, patch, processing, errors } = useForm({
        type: (other
            ? "transfer"
            : (transaction?.type ?? "expense")) as TTransactionTypeOption["value"],
        account_id: transaction
            ? isIncomingSide
                ? other.account_id
                : transaction.account_id
            : defaultAccountId,
        to_account_id: other ? (isIncomingSide ? transaction.account_id : other.account_id) : "",
        category_id: transaction?.category_id ?? "",
        amount: transaction?.amount ?? "",
        occurred_at: transaction?.occurred_at ?? formatDateInput(),
        description: transaction?.description ?? "",
    });

    transform((data) => ({ ...data, category_id: data.category_id || null }));

    const isTransfer = data.type === "transfer";
    const accountOptions = toSelectOptions(accounts, [data.account_id, data.to_account_id]);
    const categoryOptions = [
        { value: "", label: "No category" },
        ...toSelectOptions(categories, [data.category_id]),
    ];

    const submit = (): void => {
        if (transaction) {
            patch(route("transactions.update", transaction.id));

            return;
        }

        post(route("transactions.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <RadioInput<TTransactionTypeOption["value"]>
                label="Type"
                name="type"
                options={types}
                value={data.type}
                onChange={(value) => setData("type", value)}
                error={errors.type}
            />

            <div className="grid gap-6 sm:grid-cols-2">
                <TextInput
                    label="Amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    value={data.amount}
                    onChange={(value) => setData("amount", value)}
                    error={errors.amount}
                    required
                    autoFocus
                    placeholder="0.00"
                />

                <TextInput
                    label="Date"
                    name="occurred_at"
                    type="date"
                    value={data.occurred_at}
                    onChange={(value) => setData("occurred_at", value)}
                    error={errors.occurred_at}
                    required
                />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <SelectInput
                    label={isTransfer ? "From account" : "Account"}
                    name="account_id"
                    options={accountOptions}
                    value={data.account_id}
                    onChange={(value) => setData("account_id", value)}
                    error={errors.account_id}
                />

                {isTransfer ? (
                    <SelectInput
                        label="To account"
                        name="to_account_id"
                        options={[{ value: "", label: "Choose an account" }, ...accountOptions]}
                        value={data.to_account_id}
                        onChange={(value) => setData("to_account_id", value)}
                        error={errors.to_account_id}
                    />
                ) : (
                    <SelectInput
                        label="Category"
                        name="category_id"
                        options={categoryOptions}
                        value={data.category_id}
                        onChange={(value) => setData("category_id", value)}
                        error={errors.category_id}
                    />
                )}
            </div>

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="Optional"
            />

            <div className="flex items-center gap-3">
                <Button className="cursor-pointer" type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    {transaction ? "Save changes" : "Create transaction"}
                </Button>
                <Button
                    className="cursor-pointer"
                    variant="ghost"
                    nativeButton={false}
                    render={
                        <Link
                            href={
                                transaction
                                    ? route("transactions.show", transaction.id)
                                    : route("transactions.index")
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
