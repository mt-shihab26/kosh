import { formatDateTimeInput, formatUtcDateTime, formatUtcOffset } from "@/lib/formats";

import type { TFile, TTag, TTransaction } from "@/types/models";
import type {
    TAccountOption,
    TCategoryOption,
    TTagOption,
    TTransactionTypeOption,
} from "@/types/options";

import { useRef } from "react";
import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { TransactionTypeInput } from "@/components/forms/transaction-type-input";
import { CategoryInput } from "@/components/forms/category-input";
import { AttachmentsInput } from "@/components/forms/attachments-input";
import { TagsInput } from "@/components/forms/tags-input";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { TextInput } from "@/components/forms/text-input";
import { AmountInput } from "@/components/forms/amount-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const TransactionForm = ({
    transaction,
    types,
    accounts,
    categories,
    tags,
    accountId,
}: {
    transaction?: TTransaction & {
        files: TFile[];
        tags: Pick<TTag, "id" | "name" | "color">[];
        transaction: (Pick<TTransaction, "id" | "account_id" | "type"> & { files: TFile[] }) | null;
    };
    types: TTransactionTypeOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    tags: TTagOption[];
    accountId?: string | null;
}) => {
    const isMobile = useIsMobile();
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
        tags: transaction?.tags.map((tag) => tag.name) ?? [],
        attachments: [] as File[],
        remove_attachments: [] as string[],
    });

    const isAddingAnother = useRef(false);

    transform((data) => ({
        ...data,
        category_id: data.category_id || null,
        occurred_at: formatUtcDateTime(data.occurred_at),
        ...(transaction && { _method: "patch" }),
        ...(isAddingAnother.current && { add_another: true }),
    }));

    const isTransfer = data.type === "transfer";
    const currency =
        accounts.find((account) => account.value === data.account_id)?.currency ?? "BDT";

    const storedAttachments = [...(transaction?.files ?? []), ...(other?.files ?? [])].filter(
        (file) => !data.remove_attachments.includes(file.id),
    );
    const attachmentsError = Object.entries(errors).find(
        ([key]) => key === "attachments" || key.startsWith("attachments."),
    )?.[1];
    const tagsError = Object.entries(errors).find(
        ([key]) => key === "tags" || key.startsWith("tags."),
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
                <AmountInput
                    label="Amount"
                    name="amount"
                    currency={currency}
                    sign={data.type === "income" ? "+" : data.type === "expense" ? "-" : undefined}
                    size="lg"
                    className="sm:col-span-2"
                    value={data.amount}
                    onChange={(value) => setData("amount", value)}
                    error={errors.amount}
                    required
                    autoFocus={!isMobile}
                    placeholder="e.g. 1,500.00"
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
                <AccountSelectInput
                    label={isTransfer ? "From account" : "Account"}
                    name="account_id"
                    accounts={accounts}
                    value={data.account_id}
                    onChange={(value) =>
                        setData((previous) => {
                            const fromCurrency = accounts.find(
                                (account) => account.value === value,
                            )?.currency;
                            const toCurrency = accounts.find(
                                (account) => account.value === previous.to_account_id,
                            )?.currency;

                            return {
                                ...previous,
                                account_id: value,
                                to_account_id:
                                    previous.to_account_id === value || fromCurrency !== toCurrency
                                        ? ""
                                        : previous.to_account_id,
                            };
                        })
                    }
                    error={errors.account_id}
                />

                {isTransfer && (
                    <AccountSelectInput
                        label="To account"
                        name="to_account_id"
                        emptyLabel="Choose an account"
                        accounts={accounts.filter(
                            (account) =>
                                account.value !== data.account_id && account.currency === currency,
                        )}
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
                placeholder="e.g. Lunch with friends, groceries for the week"
            />

            <TagsInput
                id="tags"
                label="Tags"
                options={tags}
                value={data.tags}
                onChange={(value) => setData("tags", value)}
                error={tagsError}
            />

            <AttachmentsInput
                hint="Receipts, bills or any other file, up to 20 MB each"
                error={attachmentsError}
                storedFiles={storedAttachments}
                newFiles={data.attachments}
                onAdd={(files) => setData("attachments", [...data.attachments, ...files])}
                onRemoveStored={(id) =>
                    setData("remove_attachments", [...data.remove_attachments, id])
                }
                onRemoveNew={(index) =>
                    setData(
                        "attachments",
                        data.attachments.filter((_, fileIndex) => fileIndex !== index),
                    )
                }
            />

            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex items-center gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:flex-wrap sm:justify-center sm:border-t-0 sm:bg-transparent sm:p-0">
                <Button
                    className="flex-1 cursor-pointer sm:flex-none"
                    type="submit"
                    disabled={processing}
                    onClick={() => (isAddingAnother.current = false)}
                >
                    {processing && <Spinner />}
                    <span className="sm:hidden">Save</span>
                    <span className="hidden sm:inline">
                        {transaction ? "Save changes" : "Create transaction"}
                    </span>
                </Button>
                {!transaction && (
                    <Button
                        className="flex-1 cursor-pointer sm:flex-none"
                        type="submit"
                        variant="outline"
                        disabled={processing}
                        onClick={() => (isAddingAnother.current = true)}
                    >
                        <span className="sm:hidden">Save & new</span>
                        <span className="hidden sm:inline">Save & add another</span>
                    </Button>
                )}
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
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
