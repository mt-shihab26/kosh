import type { ComponentProps, ReactNode } from "react";
import type { TBudgetPeriod, TColor, TCurrency, TIcon } from "@/types/enums";
import type { TBudgetProgress } from "@/types/models";

import { useState } from "react";
import { router } from "@inertiajs/react";
import { formatCurrentPeriod } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { RiCheckboxBlankCircleLine, RiCheckLine, RiCloseLine } from "@remixicon/react";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { BudgetProgress } from "@/components/screens/budgets/progress";
import { RecurringTransactionRow } from "@/components/screens/recurring-transactions/row";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const DISMISSED_KEY = "welcome-guide-dismissed";

type TDashboardBudget = {
    id: string;
    amount: string;
    period: TBudgetPeriod;
    currency: TCurrency;
    category: {
        id: string;
        name: string;
        color: TColor | null;
        icon: TIcon | null;
        logo: string | null;
    };
    progress: TBudgetProgress;
};

const Section = ({
    title,
    action,
    children,
}: {
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) => (
    <div className="flex flex-col">
        <div className="flex items-center justify-between gap-4 bg-muted/50 px-4 py-2">
            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {title}
            </span>
            {action}
        </div>
        <div className="flex flex-col divide-y">{children}</div>
    </div>
);

export const NeedsAttention = ({
    setup,
    recurringTransactions,
    budgets,
}: {
    setup: { account: boolean; category: boolean; transaction: boolean };
    recurringTransactions: ComponentProps<typeof RecurringTransactionRow>["recurringTransaction"][];
    budgets?: TDashboardBudget[];
}) => {
    const [isGuideDismissed, setIsGuideDismissed] = useState(
        () => typeof localStorage !== "undefined" && localStorage.getItem(DISMISSED_KEY) === "1",
    );
    const [processing, setProcessing] = useState<{ id: string; action: "confirm" | "skip" } | null>(
        null,
    );

    const steps = [
        {
            title: "Add an account",
            href: route("accounts.create"),
            action: "Add account",
            isDone: setup.account,
        },
        {
            title: "Set up categories",
            href: route("categories.create"),
            action: "Add category",
            isDone: setup.category,
        },
        {
            title: "Record a transaction",
            href: route("transactions.create"),
            action: "Add transaction",
            isDone: setup.transaction,
        },
    ];

    const openSteps = isGuideDismissed ? [] : steps.filter((step) => !step.isDone);
    const closeBudgets = (budgets ?? []).filter((budget) => budget.progress.percent >= 80);

    if (openSteps.length === 0 && recurringTransactions.length === 0 && closeBudgets.length === 0) {
        return null;
    }

    const dismissGuide = (): void => {
        localStorage.setItem(DISMISSED_KEY, "1");
        setIsGuideDismissed(true);
    };

    const submit = (id: string, action: "confirm" | "skip"): void => {
        router.post(
            route(`recurring-transactions.${action}`, id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing({ id, action }),
                onFinish: () => setProcessing(null),
            },
        );
    };

    return (
        <div className="flex flex-col divide-y border border-primary/20">
            <div className="bg-primary/5 p-4 text-sm font-medium dark:bg-primary/10">
                Needs attention
            </div>

            {openSteps.length > 0 && (
                <Section
                    title="Getting started"
                    action={
                        <Button
                            className="-my-1 size-7 cursor-pointer"
                            variant="ghost"
                            size="icon"
                            aria-label="Dismiss getting started"
                            onClick={dismissGuide}
                        >
                            <RiCloseLine className="size-4" />
                        </Button>
                    }
                >
                    {openSteps.map((step) => (
                        <div key={step.title} className="flex items-center gap-3 px-4 py-3">
                            <RiCheckboxBlankCircleLine className="size-5 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 text-sm font-medium">{step.title}</span>
                            <Button
                                className="shrink-0 cursor-pointer"
                                variant="outline"
                                nativeButton={false}
                                render={<Link href={step.href} />}
                            >
                                {step.action}
                            </Button>
                        </div>
                    ))}
                </Section>
            )}

            {recurringTransactions.length > 0 && (
                <Section
                    title={`Due (${recurringTransactions.length})`}
                    action={
                        <Link
                            href={route("recurring-transactions.index")}
                            className="text-xs whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                        >
                            Manage
                        </Link>
                    }
                >
                    {recurringTransactions.map((recurringTransaction) => (
                        <RecurringTransactionRow
                            key={recurringTransaction.id}
                            recurringTransaction={recurringTransaction}
                            actions={
                                <>
                                    <Button
                                        className="flex-1 cursor-pointer sm:flex-none"
                                        variant="outline"
                                        disabled={processing !== null}
                                        onClick={() => submit(recurringTransaction.id, "skip")}
                                    >
                                        {processing?.id === recurringTransaction.id &&
                                            processing.action === "skip" && <Spinner />}
                                        Skip
                                    </Button>
                                    <Button
                                        className="flex-1 cursor-pointer sm:flex-none"
                                        disabled={processing !== null}
                                        onClick={() => submit(recurringTransaction.id, "confirm")}
                                    >
                                        {processing?.id === recurringTransaction.id &&
                                        processing.action === "confirm" ? (
                                            <Spinner />
                                        ) : (
                                            <RiCheckLine className="size-4" />
                                        )}
                                        Confirm
                                    </Button>
                                </>
                            }
                        />
                    ))}
                </Section>
            )}

            {closeBudgets.length > 0 && (
                <Section
                    title="Budgets"
                    action={
                        <Link
                            href={route("budgets.index")}
                            className="text-xs whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                        >
                            View all
                        </Link>
                    }
                >
                    {closeBudgets.map((budget) => (
                        <Link
                            key={budget.id}
                            href={route("transactions.index", {
                                category_id: budget.category.id,
                                type: "expense",
                                from: budget.progress.from,
                                to: budget.progress.to,
                            })}
                            className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted/50"
                        >
                            <div className="flex min-w-0 items-center justify-between gap-4">
                                <span className="flex min-w-0 items-center gap-2">
                                    <EntityAvatar
                                        color={budget.category.color}
                                        icon={budget.category.icon}
                                        logo={budget.category.logo}
                                        fallback="tag"
                                        className="size-6"
                                    />
                                    <span className="truncate text-sm font-medium">
                                        {budget.category.name}
                                    </span>
                                </span>
                                <span className="shrink-0 text-xs text-muted-foreground">
                                    {formatCurrentPeriod(budget.period)}
                                </span>
                            </div>
                            <BudgetProgress
                                amount={budget.amount}
                                currency={budget.currency}
                                progress={budget.progress}
                            />
                        </Link>
                    ))}
                </Section>
            )}
        </div>
    );
};
