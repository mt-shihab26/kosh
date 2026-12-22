import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { RiAddLine, RiFundsLine } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { EmptyState } from "@/components/elements/empty-state";
import { PageHeader } from "@/components/elements/page-header";
import { BudgetRow } from "@/components/screens/tracking/budgets/row";
import { Button } from "@/components/ui/button";

const Budgets = ({ budgets }: { budgets: ComponentProps<typeof BudgetRow>["budget"][] }) => {
    return (
        <AppLayout
            title="Budgets"
            breadcrumbs={[{ title: "Budgets", href: route("budgets.index") }]}
        >
            <PageHeader
                title="Budgets"
                count={budgets.length}
                description="Spending limits for your categories, and how much of each is left"
                actions={
                    <Button
                        className="cursor-pointer max-sm:w-10 max-sm:px-0"
                        nativeButton={false}
                        aria-label="New budget"
                        render={<Link href={route("budgets.create")} />}
                    >
                        <RiAddLine className="size-4" />
                        <span className="hidden sm:inline">New budget</span>
                    </Button>
                }
            />

            {budgets.length === 0 ? (
                <EmptyState
                    icon={RiFundsLine}
                    title="No budgets yet"
                    description="Set a weekly, monthly or yearly limit on a category to see how much is left"
                    action={{ label: "New budget", href: route("budgets.create"), icon: RiAddLine }}
                />
            ) : (
                <div className="-mx-4 flex flex-col divide-y border-y sm:mx-0 sm:border">
                    {budgets.map((budget) => (
                        <BudgetRow key={budget.id} budget={budget} />
                    ))}
                </div>
            )}
        </AppLayout>
    );
};

export default Budgets;
