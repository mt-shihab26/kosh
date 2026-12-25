import type { TFrequency } from "@/types/enums";
import type { TRecurringTransaction } from "@/types/models";
import type {
    TAccountOption,
    TCategoryOption,
    TFrequencyOption,
    TTransactionTypeOption,
} from "@/types/options";

import { formatDateInput, formatSchedule } from "@/lib/formats";

import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useShared } from "@/hooks/use-shared";

import { Link } from "@inertiajs/react";
import { RiInformationLine } from "@remixicon/react";
import { Form } from "@/components/forms/form";
import { TransactionTypeInput } from "@/components/forms/transaction-type-input";
import { CategoryInput } from "@/components/forms/category-input";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { AmountInput } from "@/components/forms/amount-input";
import { NumberInput } from "@/components/forms/number-input";
import { SelectInput } from "@/components/forms/select-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export const RecurringTransactionForm = ({
    recurringTransaction,
    types,
    frequencies,
    accounts,
    categories,
    accountId,
    template,
}: {
    recurringTransaction?: TRecurringTransaction;
    types: TTransactionTypeOption[];
    frequencies: TFrequencyOption[];
    accounts: TAccountOption[];
    categories: TCategoryOption[];
    accountId?: string | null;
    template?: {
        type: TTransactionTypeOption["value"];
        account_id: string;
        category_id: string | null;
        amount: string;
        description: string | null;
        next_on: string;
    } | null;
}) => {
    const isMobile = useIsMobile();
    const defaultCurrency = useShared().user.currency;
    const defaultAccountId =
        accountId ?? accounts.find((account) => !account.archived)?.value ?? "";

    const { data, setData, transform, post, processing, errors } = useForm({
        type: (recurringTransaction?.type ??
            template?.type ??
            "expense") as TTransactionTypeOption["value"],
        account_id: recurringTransaction?.account_id ?? template?.account_id ?? defaultAccountId,
        category_id: recurringTransaction?.category_id ?? template?.category_id ?? "",
        amount: recurringTransaction?.amount ?? template?.amount ?? "",
        description: recurringTransaction?.description ?? template?.description ?? "",
        frequency: recurringTransaction?.frequency ?? ("monthly" as TFrequency),
        interval: String(recurringTransaction?.interval ?? 1),
        next_on: recurringTransaction?.next_on ?? template?.next_on ?? formatDateInput(),
        original_next_on: recurringTransaction?.next_on ?? null,
        ends_on: recurringTransaction?.ends_on ?? "",
        auto_create: recurringTransaction?.auto_create ?? false,
        archived: recurringTransaction ? recurringTransaction.archived_at !== null : false,
    });

    transform((data) => ({
        ...data,
        category_id: data.category_id || null,
        ends_on: data.ends_on || null,
        interval: Number(data.interval) || 1,
        ...(recurringTransaction ? { _method: "patch" } : { archived: undefined }),
    }));

    const currency =
        accounts.find((account) => account.value === data.account_id)?.currency ?? defaultCurrency;
    const unit = { daily: "day", weekly: "week", monthly: "month", yearly: "year" }[data.frequency];
    const units = `${unit}s`;
    const isMonthEnd =
        ["monthly", "yearly"].includes(data.frequency) && Number(data.next_on.slice(8)) > 28;

    const submit = (): void => {
        post(
            recurringTransaction
                ? route("recurring-transactions.update", recurringTransaction.id)
                : route("recurring-transactions.store"),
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
                sign={data.type === "income" ? "+" : "-"}
                size="lg"
                value={data.amount}
                onChange={(value) => setData("amount", value)}
                error={errors.amount}
                required
                autoFocus={!isMobile}
                placeholder="e.g. 25,000.00"
            />

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                maxLength={255}
                placeholder="e.g. Rent, Salary, Netflix"
            />

            <div className="grid gap-6 sm:grid-cols-2">
                <AccountSelectInput
                    label="Account"
                    name="account_id"
                    accounts={accounts}
                    value={data.account_id}
                    onChange={(value) => setData("account_id", value)}
                    error={errors.account_id}
                />

                <CategoryInput
                    id="category_id"
                    label="Category"
                    emptyLabel="No category"
                    categories={categories}
                    value={data.category_id}
                    onChange={(value) => setData("category_id", value)}
                    error={errors.category_id}
                />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <SelectInput<TFrequency>
                    label="Repeats"
                    name="frequency"
                    options={frequencies}
                    value={data.frequency}
                    onChange={(value) => setData("frequency", value)}
                    error={errors.frequency}
                />

                <div className="flex flex-col gap-2">
                    <NumberInput
                        label="Repeat every"
                        name="interval"
                        value={data.interval}
                        onChange={(value) => setData("interval", value)}
                        error={errors.interval}
                        max={365}
                        required
                        action={
                            <Tooltip>
                                <TooltipTrigger
                                    render={
                                        <button
                                            type="button"
                                            className="flex cursor-pointer text-muted-foreground hover:text-foreground"
                                            aria-label="What repeat every means"
                                        />
                                    }
                                >
                                    <RiInformationLine className="size-4" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-64">
                                    How many {units} between each transaction. 1 is every {unit}, 2
                                    is every other {unit}, 3 is every third {unit}.
                                </TooltipContent>
                            </Tooltip>
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        {formatSchedule(data.frequency, Number(data.interval) || 1)}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                    <TextInput
                        label="Next date"
                        name="next_on"
                        type="date"
                        value={data.next_on}
                        onChange={(value) => setData("next_on", value)}
                        error={errors.next_on}
                        required
                    />
                    {isMonthEnd && (
                        <p className="text-xs text-muted-foreground">
                            Falls on the last day in shorter months
                        </p>
                    )}
                </div>

                <TextInput
                    label="End date"
                    name="ends_on"
                    type="date"
                    value={data.ends_on}
                    onChange={(value) => setData("ends_on", value)}
                    error={errors.ends_on}
                    min={data.next_on}
                />
            </div>

            <CheckboxInput
                label="Create the transaction automatically on each date, without asking"
                name="auto_create"
                checked={data.auto_create}
                onChange={(checked) => setData("auto_create", checked)}
                error={errors.auto_create}
            />

            {recurringTransaction && (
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
                    {recurringTransaction ? "Save changes" : "Create recurring transaction"}
                </Button>
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
                    variant="ghost"
                    nativeButton={false}
                    render={<Link href={route("recurring-transactions.index")} />}
                >
                    Cancel
                </Button>
            </div>
        </Form>
    );
};
