import type { ComponentProps } from "react";
import type { TCategory } from "@/types/models";

import { AppLayout } from "@/layouts/app-layout";
import { BudgetForm } from "@/components/screens/budgets/form";
import { DeleteDialog } from "@/components/elements/delete-dialog";

type TFormProps = ComponentProps<typeof BudgetForm>;

const EditBudget = ({
    budget,
    periods,
    currencies,
    categories,
}: {
    budget: NonNullable<TFormProps["budget"]> & { category: Pick<TCategory, "id" | "name"> };
    periods: TFormProps["periods"];
    currencies: TFormProps["currencies"];
    categories: TFormProps["categories"];
}) => {
    return (
        <AppLayout
            title="Edit budget"
            breadcrumbs={[
                { title: "Budgets", href: route("budgets.index") },
                { title: budget.category.name, href: route("budgets.edit", budget.id) },
            ]}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <h1 className="sr-only">Edit budget</h1>
                        <p className="text-sm text-muted-foreground">
                            Changing the period starts the budget again from the current one.
                        </p>
                    </div>
                    <DeleteDialog
                        title="Delete budget?"
                        description={`The budget for "${budget.category.name}" will be deleted. The category and its transactions stay.`}
                        action="Delete"
                        url={route("budgets.destroy", budget.id)}
                    />
                </div>

                <BudgetForm
                    budget={budget}
                    periods={periods}
                    currencies={currencies}
                    categories={categories}
                />
            </div>
        </AppLayout>
    );
};

export default EditBudget;
