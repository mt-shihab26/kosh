import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { BudgetForm } from "@/components/screens/tracking/budgets/form";

type TFormProps = ComponentProps<typeof BudgetForm>;

const CreateBudget = ({
    periods,
    currencies,
    categories,
    categoryId,
    currency,
}: {
    periods: TFormProps["periods"];
    currencies: TFormProps["currencies"];
    categories: TFormProps["categories"];
    categoryId: TFormProps["categoryId"];
    currency: TFormProps["currency"];
}) => {
    return (
        <AppLayout
            title="New budget"
            breadcrumbs={[
                { title: "Budgets", href: route("budgets.index") },
                { title: "New", href: route("budgets.create") },
            ]}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div>
                    <h1 className="sr-only">New budget</h1>
                    <p className="hidden text-sm text-muted-foreground sm:block">
                        A spending limit for a category, each week, month or year
                    </p>
                </div>

                {categories.length === 0 ? (
                    <p className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                        Add a category before adding budgets
                    </p>
                ) : (
                    <BudgetForm
                        periods={periods}
                        currencies={currencies}
                        categories={categories}
                        categoryId={categoryId}
                        currency={currency}
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default CreateBudget;
