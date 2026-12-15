import {
    formatArchivedLabel,
    formatDateTimeInput,
    formatUtcDateTime,
    formatUtcOffset,
} from "@/lib/formats";

import type { TFile, TTransaction } from "@/types/models";
import type { TAccountOption, TCategoryOption, TTransactionTypeOption } from "@/types/options";
import type { ReactNode } from "react";

import { useForm } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { TransactionTypeInput } from "@/components/forms/transaction-type-input";
import { CategoryInput } from "@/components/forms/category-input";
import { FileUpload } from "@/components/forms/file-upload";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { FileList } from "@/components/elements/file-list";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const toSelectOptions = (
    options: TAccountOption[],
    selected: string[],
): { value: string; label: string; icon: ReactNode }[] => {
    return options
        .filter((option) => !option.archived || selected.includes(option.value))
        .map((option) => ({
            value: option.value,
            label: formatArchivedLabel(option.label, option.archived),
            icon: (
                <EntityAvatar
                    color={option.color}
                    icon={option.icon}
                    logo={option.logo}
                    fallback="wallet"
                    className="size-5"
                />
            ),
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
        files: TFile[];
        transaction: (Pick<TTransaction, "id" | "account_id" | "type"> & { files: TFile[] }) | null;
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

    const { data, setData, transform, post, processing, errors } = useForm({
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
        occurred_at: formatDateTimeInput(transaction?.occurred_at),
        description: transaction?.description ?? "",
        attachments: [] as File[],
        remove_attachments: [] as string[],
    });

    transform((data) => ({
        ...data,
        category_id: data.category_id || null,
        occurred_at: formatUtcDateTime(data.occurred_at),
        ...(transaction && { _method: "patch" }),
    }));

    const isTransfer = data.type === "transfer";
    const accountOptions = toSelectOptions(accounts, [data.account_id, data.to_account_id]);

    const storedAttachments = [...(transaction?.files ?? []), ...(other?.files ?? [])].filter(
        (file) => !data.remove_attachments.includes(file.id),
    );
    const attachmentsError = Object.entries(errors).find(
        ([key]) => key === "attachments" || key.startsWith("attachments."),
    )?.[1];

    const submit = (): void => {
        post(
            transaction
                ? route("transactions.update", transaction.id)
                : route("transactions.store"),
            { forceFormData: true },
        );
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <TransactionTypeInput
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
                    label={`Date & time (${formatUtcOffset(data.occurred_at || undefined)})`}
                    name="occurred_at"
                    type="datetime-local"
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
                    onChange={(value) =>
                        setData((previous) => ({
                            ...previous,
                            account_id: value,
                            to_account_id:
                                previous.to_account_id === value ? "" : previous.to_account_id,
                        }))
                    }
                    error={errors.account_id}
                />

                {isTransfer && (
                    <SelectInput
                        label="To account"
                        name="to_account_id"
                        options={[
                            { value: "", label: "Choose an account" },
                            ...accountOptions.filter((option) => option.value !== data.account_id),
                        ]}
                        value={data.to_account_id}
                        onChange={(value) => setData("to_account_id", value)}
                        error={errors.to_account_id}
                    />
                )}
            </div>

            {!isTransfer && (
                <CategoryInput
                    id="category_id"
                    label="Category"
                    emptyLabel="No category"
                    categories={categories}
                    value={data.category_id}
                    onChange={(value) => setData("category_id", value)}
                    error={errors.category_id}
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

            <div className="flex flex-col gap-3">
                <FileUpload
                    label="Attachments"
                    multiple
                    hint="Receipts, bills or any other file, up to 20 MB each"
                    onChange={(files) => setData("attachments", [...data.attachments, ...files])}
                    error={attachmentsError}
                />

                {(storedAttachments.length > 0 || data.attachments.length > 0) && (
                    <FileList
                        files={[
                            ...storedAttachments,
                            ...data.attachments.map((file, index) => ({
                                id: `new-${index}`,
                                name: file.name,
                                size: file.size,
                            })),
                        ]}
                        onRemove={(id) =>
                            id.startsWith("new-")
                                ? setData(
                                      "attachments",
                                      data.attachments.filter((_, index) => `new-${index}` !== id),
                                  )
                                : setData("remove_attachments", [...data.remove_attachments, id])
                        }
                    />
                )}
            </div>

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
