import {
    formatDateTimeInput,
    formatNumber,
    formatUtcDateTime,
    formatUtcOffset,
} from "@/lib/formats";

import type { TCurrency, TTransactionType } from "@/types/enums";
import type { TFile, TTag, TTransaction } from "@/types/models";
import type {
    TAccountOption,
    TCategoryOption,
    TTagOption,
    TTransactionTypeOption,
} from "@/types/options";

import { useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useShared } from "@/hooks/use-shared";

import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiCalendarLine, RiGitForkLine } from "@remixicon/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Form } from "@/components/forms/form";
import { FormField } from "@/components/forms/form-field";
import { TransactionTypeInput } from "@/components/forms/transaction-type-input";
import { CategoryInput } from "@/components/forms/category-input";
import { AttachmentsInput } from "@/components/forms/attachments-input";
import { TagsInput } from "@/components/forms/tags-input";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { TextInput } from "@/components/forms/text-input";
import { NumberInput } from "@/components/forms/number-input";
import { AmountInput } from "@/components/forms/amount-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import {
    SplitInput,
    type TSplitPart,
} from "@/components/screens/tracking/transactions/form/split-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const formatRate = (rate: number): string => rate.toFixed(rate >= 1 ? 4 : 8).replace(/\.?0+$/, "");

export const TransactionForm = ({
    transaction,
    types,
    accounts,
    categories,
    tags,
    accountId,
    topCategories,
    suggestions = [],
    template,
    rates,
    attachmentLimits,
}: {
    transaction?: TTransaction & {
        files: TFile[];
        tags: Pick<TTag, "id" | "name" | "color">[];
        transaction:
            | (Pick<TTransaction, "id" | "account_id" | "type" | "amount"> & { files: TFile[] })
            | null;
        splits: { category_id: string | null; amount: string }[];
    };
    types: TTransactionTypeOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    tags: TTagOption[];
    accountId?: string | null;
    topCategories?: { income: string[]; expense: string[] };
    suggestions?: { description: string; type: TTransactionType; category_id: string }[];
    template?: {
        type: TTransactionTypeOption["value"];
        account_id: string;
        to_account_id: string | null;
        category_id: string | null;
        amount: string;
        to_amount: string | null;
        description: string | null;
        tags: string[];
        splits: { category_id: string | null; amount: string }[];
    } | null;
    rates: Partial<Record<TCurrency, string>>;
    attachmentLimits: { count: number; sizeMb: number };
}) => {
    const isMobile = useIsMobile();
    const defaultCurrency = useShared().user.currency;
    const [isDateOpen, setIsDateOpen] = useState(Boolean(transaction));
    const [isDetailsOpen, setIsDetailsOpen] = useState(
        Boolean(
            transaction?.description ||
            transaction?.tags.length ||
            transaction?.files.length ||
            template?.description ||
            template?.tags.length,
        ),
    );
    const other = transaction?.transaction ?? null;
    const isIncomingSide = other !== null && transaction?.type === "income";
    const defaultAccountId =
        accountId ?? accounts.find((account) => !account.archived)?.value ?? "";

    const { data, setData, transform, post, processing, errors } = useForm({
        type: (other
            ? "transfer"
            : (transaction?.type ??
              template?.type ??
              "expense")) as TTransactionTypeOption["value"],
        account_id: transaction
            ? isIncomingSide
                ? other.account_id
                : transaction.account_id
            : (template?.account_id ?? defaultAccountId),
        to_account_id: other
            ? isIncomingSide
                ? transaction.account_id
                : other.account_id
            : (template?.to_account_id ?? ""),
        category_id: transaction?.category_id ?? template?.category_id ?? "",
        amount: (isIncomingSide ? other.amount : transaction?.amount) ?? template?.amount ?? "",
        to_amount: other
            ? isIncomingSide
                ? transaction.amount
                : other.amount
            : (template?.to_amount ?? ""),
        occurred_at: formatDateTimeInput(transaction?.occurred_at),
        description: transaction?.description ?? template?.description ?? "",
        tags: transaction?.tags.map((tag) => tag.name) ?? template?.tags ?? [],
        attachments: [] as File[],
        remove_attachments: [] as string[],
        splits: (transaction?.splits ?? template?.splits ?? []).map((split) => ({
            category_id: split.category_id ?? "",
            amount: split.amount,
        })) as TSplitPart[],
    });

    const [isReceivedEdited, setIsReceivedEdited] = useState(data.to_amount !== "");
    const [customRate, setCustomRate] = useState<string | null>(null);
    const [suggestedCategoryId, setSuggestedCategoryId] = useState("");

    const isAddingAnother = useRef(false);

    transform((data) => ({
        ...data,
        category_id: isSplit ? null : data.category_id || null,
        splits: isSplit ? data.splits : [],
        to_amount: isBetweenCurrencies ? toAmount : "",
        occurred_at:
            transaction && data.occurred_at === formatDateTimeInput(transaction.occurred_at)
                ? transaction.occurred_at
                : formatUtcDateTime(isDateOpen ? data.occurred_at : formatDateTimeInput()),
        ...(transaction && { _method: "patch" }),
        ...(isAddingAnother.current && { add_another: true }),
    }));

    const isTransfer = data.type === "transfer";
    const isSplit = !isTransfer && data.splits.length > 0;
    const splitErrors = Object.fromEntries(
        Object.entries(errors).filter(([key]) => key === "splits" || key.startsWith("splits.")),
    );
    const currency =
        accounts.find((account) => account.value === data.account_id)?.currency ?? defaultCurrency;
    const toCurrency =
        accounts.find((account) => account.value === data.to_account_id)?.currency ?? currency;
    const isBetweenCurrencies = isTransfer && toCurrency !== currency;
    const currentRate =
        Number(currency === defaultCurrency ? 1 : rates[currency]) /
        Number(toCurrency === defaultCurrency ? 1 : rates[toCurrency]);
    const hasCurrentRate = Number.isFinite(currentRate) && currentRate > 0;
    const suggestedToAmount =
        Number(data.amount) * (customRate === null ? currentRate : Number(customRate));
    const toAmount = isReceivedEdited
        ? data.to_amount
        : suggestedToAmount >= 0.01
          ? suggestedToAmount.toFixed(2)
          : "";
    const transferRate = isReceivedEdited
        ? Number(data.amount) > 0
            ? Number(toAmount) / Number(data.amount)
            : 0
        : hasCurrentRate
          ? currentRate
          : 0;
    const rate = customRate ?? (transferRate > 0 ? formatRate(transferRate) : "");
    const isCurrentRate = hasCurrentRate && rate === formatRate(currentRate);

    const resetToCurrentRate = (): void => {
        setCustomRate(null);
        setIsReceivedEdited(false);
    };

    const storedAttachments = [...(transaction?.files ?? []), ...(other?.files ?? [])].filter(
        (file) => !data.remove_attachments.includes(file.id),
    );
    const hasTooManyAttachments =
        data.attachments.length > 0 &&
        storedAttachments.length + data.attachments.length > attachmentLimits.count;
    const attachmentsError = hasTooManyAttachments
        ? `A transaction can have up to ${attachmentLimits.count} files.`
        : Object.entries(errors).find(
              ([key]) => key === "attachments" || key.startsWith("attachments."),
          )?.[1];
    const tagsError = Object.entries(errors).find(
        ([key]) => key === "tags" || key.startsWith("tags."),
    )?.[1];
    const showDetails =
        isDetailsOpen ||
        Boolean(errors.description || tagsError || attachmentsError || data.attachments.length);
    const categoryChips =
        data.type === "transfer"
            ? []
            : (topCategories?.[data.type] ?? [])
                  .map((id) => categories.find((category) => category.value === id))
                  .filter((category) => category !== undefined);

    const changeDescription = (description: string): void => {
        if (data.category_id !== "" && data.category_id !== suggestedCategoryId) {
            setData("description", description);

            return;
        }

        const match = suggestions.find(
            (suggestion) =>
                suggestion.type === data.type &&
                suggestion.description === description.trim().toLowerCase() &&
                categories.some((category) => category.value === suggestion.category_id),
        );

        setSuggestedCategoryId(match?.category_id ?? "");
        setData((previous) => ({
            ...previous,
            description,
            category_id: match?.category_id ?? "",
        }));
    };

    const submit = (): void => {
        if (hasTooManyAttachments) {
            return;
        }

        post(
            transaction
                ? route("transactions.update", transaction.id)
                : route("transactions.store"),
            { forceFormData: true, preserveState: "errors" },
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

            <AmountInput
                label="Amount"
                name="amount"
                currency={currency}
                sign={data.type === "income" ? "+" : data.type === "expense" ? "-" : undefined}
                size="lg"
                value={data.amount}
                onChange={(value) => setData("amount", value)}
                error={errors.amount}
                required
                autoFocus={!isMobile}
                placeholder="e.g. 1,500.00"
            />

            {isSplit && (
                <SplitInput
                    parts={data.splits}
                    amount={data.amount}
                    currency={currency}
                    categories={categories}
                    errors={splitErrors}
                    onChange={(parts) => setData("splits", parts)}
                    onCancel={() =>
                        setData((previous) => ({
                            ...previous,
                            category_id: previous.splits[0]?.category_id ?? "",
                            splits: [],
                        }))
                    }
                />
            )}

            {!isTransfer && !isSplit && (
                <div className="flex flex-col gap-3">
                    {categoryChips.length > 0 && (
                        <FormField label="Category">
                            <div
                                className="flex flex-wrap gap-2"
                                role="group"
                                aria-label="Most used categories"
                            >
                                {categoryChips.map((category) => {
                                    const isSelected = data.category_id === category.value;

                                    return (
                                        <button
                                            key={category.value}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() =>
                                                setData(
                                                    "category_id",
                                                    isSelected ? "" : category.value,
                                                )
                                            }
                                            className={cn(
                                                "flex h-9 cursor-pointer items-center gap-2 border px-2.5 text-sm transition-colors",
                                                isSelected
                                                    ? "border-primary bg-primary/10 font-medium text-primary"
                                                    : "hover:bg-muted/50",
                                            )}
                                        >
                                            <EntityAvatar
                                                color={category.color}
                                                icon={category.icon}
                                                logo={category.logo}
                                                fallback="tag"
                                                className="size-5"
                                            />
                                            {category.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </FormField>
                    )}

                    <CategoryInput
                        id="category_id"
                        label={categoryChips.length > 0 ? "All categories" : "Category"}
                        emptyLabel="No category"
                        categories={categories}
                        value={data.category_id}
                        onChange={(value) => setData("category_id", value)}
                        error={errors.category_id}
                    />

                    {suggestedCategoryId !== "" && data.category_id === suggestedCategoryId && (
                        <p className="-mt-1 text-sm text-muted-foreground">
                            Suggested from earlier
                        </p>
                    )}

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="cursor-pointer self-start"
                        onClick={() =>
                            setData((previous) => ({
                                ...previous,
                                splits: [
                                    { category_id: previous.category_id, amount: previous.amount },
                                    { category_id: "", amount: "" },
                                ],
                            }))
                        }
                    >
                        <RiGitForkLine className="size-4" />
                        Split across categories
                    </Button>
                </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
                <AccountSelectInput
                    label={isTransfer ? "From account" : "Account"}
                    name="account_id"
                    accounts={accounts}
                    value={data.account_id}
                    onChange={(value) => {
                        resetToCurrentRate();
                        setData((previous) => ({
                            ...previous,
                            account_id: value,
                            to_account_id:
                                previous.to_account_id === value ? "" : previous.to_account_id,
                        }));
                    }}
                    error={errors.account_id}
                />

                {isTransfer && (
                    <AccountSelectInput
                        label="To account"
                        name="to_account_id"
                        emptyLabel="Choose an account"
                        accounts={accounts.filter((account) => account.value !== data.account_id)}
                        value={data.to_account_id}
                        onChange={(value) => {
                            resetToCurrentRate();
                            setData("to_account_id", value);
                        }}
                        error={errors.to_account_id}
                    />
                )}
            </div>

            {isBetweenCurrencies && (
                <div className="grid items-start gap-6 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <NumberInput
                            label={`Exchange rate (1 ${currency} in ${toCurrency})`}
                            name="exchange_rate"
                            decimalScale={10}
                            value={rate}
                            onChange={(value) => {
                                if (value === rate) {
                                    return;
                                }

                                setCustomRate(value);
                                setIsReceivedEdited(false);
                            }}
                            placeholder="No rate"
                        />
                        {hasCurrentRate && !isCurrentRate && (
                            <button
                                type="button"
                                onClick={resetToCurrentRate}
                                className="cursor-pointer self-start text-sm text-primary tabular-nums underline-offset-4 hover:underline"
                            >
                                Reset to 1 {currency} ={" "}
                                {formatNumber(currentRate, currentRate >= 1 ? 4 : 8)} {toCurrency}
                            </button>
                        )}
                    </div>
                    <AmountInput
                        label="They receive"
                        name="to_amount"
                        currency={toCurrency}
                        value={toAmount}
                        onChange={(value) => {
                            if (value === toAmount) {
                                return;
                            }

                            setCustomRate(null);
                            setIsReceivedEdited(true);
                            setData("to_amount", value);
                        }}
                        error={errors.to_amount}
                        required
                        placeholder="e.g. 12,150.00"
                    />
                </div>
            )}

            {isDateOpen && (
                <TextInput
                    label={`Date & time (${formatUtcOffset(data.occurred_at || undefined)})`}
                    name="occurred_at"
                    type="datetime-local"
                    value={data.occurred_at}
                    onChange={(value) => setData("occurred_at", value)}
                    error={errors.occurred_at}
                    required
                />
            )}

            {(!isDateOpen || !showDetails) && (
                <div className="flex flex-wrap items-center gap-2">
                    {!isDateOpen && (
                        <button
                            type="button"
                            aria-label="Change date and time"
                            onClick={() => {
                                setData("occurred_at", formatDateTimeInput());
                                setIsDateOpen(true);
                            }}
                            className="flex h-9 cursor-pointer items-center gap-2 border px-3 text-sm transition-colors hover:bg-muted/50"
                        >
                            <RiCalendarLine className="size-4 text-muted-foreground" />
                            Now
                        </button>
                    )}
                    {!showDetails && (
                        <button
                            type="button"
                            onClick={() => setIsDetailsOpen(true)}
                            className="flex h-9 cursor-pointer items-center gap-2 border px-3 text-sm transition-colors hover:bg-muted/50"
                        >
                            <RiAddLine className="size-4 text-muted-foreground" />
                            Add note, tags or receipt
                        </button>
                    )}
                </div>
            )}

            {showDetails && (
                <>
                    <TextareaInput
                        label="Description"
                        name="description"
                        value={data.description}
                        onChange={changeDescription}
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
                        hint={`Receipts, bills or any other file. Up to ${attachmentLimits.count} files, ${attachmentLimits.sizeMb} MB each`}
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
                </>
            )}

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
