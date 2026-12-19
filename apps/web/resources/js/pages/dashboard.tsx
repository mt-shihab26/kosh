import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TotalBalance } from "@/components/elements/total-balance";
import { CashFlowChart } from "@/components/screens/dashboard/cash-flow-chart";
import { AccountBalances } from "@/components/screens/dashboard/account-balances";
import { PeriodSummaries } from "@/components/screens/dashboard/period-summaries";
import { RecentTransactions } from "@/components/screens/transactions/recent";
import { TopCategories } from "@/components/screens/dashboard/top-categories";
import { WelcomeGuide } from "@/components/screens/dashboard/welcome-guide";
import { DueRecurringTransactions } from "@/components/screens/dashboard/due-recurring-transactions";
import { Budgets } from "@/components/screens/dashboard/budgets";

const Dashboard = ({
    balances,
    accounts,
    accountBalances,
    summaries,
    recentTransactions,
    dueRecurringTransactions,
    setup,
    cashFlow,
    topCategories,
    budgets,
}: {
    balances: ComponentProps<typeof TotalBalance>["balances"];
    accounts: ComponentProps<typeof AccountBalances>["accounts"];
    accountBalances: Record<string, string>;
    summaries: ComponentProps<typeof PeriodSummaries>["summaries"];
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
    dueRecurringTransactions: ComponentProps<
        typeof DueRecurringTransactions
    >["recurringTransactions"];
    setup: ComponentProps<typeof WelcomeGuide>["setup"];
    cashFlow?: ComponentProps<typeof CashFlowChart>["cashFlow"];
    topCategories?: ComponentProps<typeof TopCategories>["topCategories"];
    budgets?: ComponentProps<typeof Budgets>["budgets"];
}) => {
    return (
        <AppLayout
            title="Dashboard"
            breadcrumbs={[
                {
                    title: "Dashboard",
                    href: route("dashboard.index"),
                },
            ]}
        >
            <WelcomeGuide setup={setup} />

            <DueRecurringTransactions recurringTransactions={dueRecurringTransactions} />

            <div className="flex flex-col gap-3 border border-primary/20 bg-primary/5 p-4 dark:bg-primary/10">
                <TotalBalance balances={balances} />
                <AccountBalances accounts={accounts} balances={accountBalances} />
            </div>

            <PeriodSummaries summaries={summaries} />

            <div className="grid gap-4 *:min-w-0 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <CashFlowChart cashFlow={cashFlow} />
                </div>
                <TopCategories topCategories={topCategories} totals={summaries.month.current} />
            </div>

            <Budgets budgets={budgets} />

            <RecentTransactions
                transactions={recentTransactions}
                viewAllHref={route("transactions.index", { from: "", to: "" })}
            />
        </AppLayout>
    );
};

export default Dashboard;
