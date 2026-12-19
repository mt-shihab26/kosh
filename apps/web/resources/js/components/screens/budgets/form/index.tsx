import type { TBudgetPeriod, TCurrency } from "@/types/enums";
import type { TBudget } from "@/types/models";
import type { TBudgetPeriodOption, TCategoryOption, TCurrencyOption } from "@/types/options";

import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { CategoryInput } from "@/components/forms/category-input";
import { AmountInput } from "@/components/forms/amount-input";
import { SelectInput } from "@/components/forms/select-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const BudgetForm = ({
    budget,
    periods,
    currencies,
    categories,
    categoryId,
    currency,
}: {
    budget?: TBudget;
    periods: TBudgetPeriodOption[];
    currencies: TCurrencyOption[];
    categories: TCategoryOption[];
    categoryId?: string | null;
    currency?: TCurrency;
}) => {
    const isMobile = useIsMobile();

    const { data, setData, transform, post, processing, errors } = useForm({
        category_id: budget?.category_id ?? categoryId ?? "",
        amount: budget?.amount ?? "",
        period: budget?.period ?? ("monthly" as TBudgetPeriod),
        currency: budget?.currency ?? currency ?? ("BDT" as TCurrency),
        archived: budget ? budget.archived_at !== null : false,
    });

    transform((data) => ({
        ...data,
        ...(budget ? { _method: "patch" } : { archived: undefined }),
    }));

    const unit = { weekly: "week", monthly: "month", yearly: "year" }[data.period];

    const submit = (): void => {
        post(budget ? route("budgets.update", budget.id) : route("budgets.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <CategoryInput
                id="category_id"
                label="Category"
                emptyLabel="Choose a category"
                categories={categories}
                value={data.category_id}
                onChange={(value) => setData("category_id", value)}
                error={errors.category_id}
            />

            <div className="flex flex-col gap-2">
                <AmountInput
                    label="Limit"
                    name="amount"
                    currency={data.currency}
                    size="lg"
                    value={data.amount}
                    onChange={(value) => setData("amount", value)}
                    error={errors.amount}
                    required
                    autoFocus={!isMobile && budget === undefined && data.category_id !== ""}
                    placeholder="e.g. 10,000.00"
                />
                <p className="text-xs text-muted-foreground">
                    The most to spend in this category and its subcategories each {unit}. It starts
                    again every {unit}, and what's left doesn't carry over.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <SelectInput<TBudgetPeriod>
                    label="Period"
                    name="period"
                    options={periods}
                    value={data.period}
                    onChange={(value) => setData("period", value)}
                    error={errors.period}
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

            {budget && (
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
                    {budget ? "Save changes" : "Create budget"}
                </Button>
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
                    variant="ghost"
                    nativeButton={false}
                    render={<Link href={route("budgets.index")} />}
                >
                    Cancel
                </Button>
            </div>
        </Form>
    );
};
