import type { ComponentProps } from "react";

import { Link } from "@inertiajs/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { TotalBalance } from "@/components/elements/total-balance";

import { RecentTransactions } from "@/components/screens/tracking/transactions/recent";

import { AccountBalances } from "@/components/screens/general/dashboard/account-balances";
import { PeriodSummary } from "@/components/screens/general/dashboard/period-summary";
import { TopCategories } from "@/components/screens/general/dashboard/top-categories";
import { NeedsAttention } from "@/components/screens/general/dashboard/needs-attention";

const Dashboard = ({
    balances,
    owed,
    combined,
    accounts,
    accountBalances,
    month,
    recentTransactions,
    dueRecurringTransactions,
    setup,
    topCategories,
    budgets,
}: {
    balances: ComponentProps<typeof TotalBalance>["balances"];
    owed: ComponentProps<typeof TotalBalance>["owed"];
    combined: ComponentProps<typeof TotalBalance>["combined"];
    accounts: ComponentProps<typeof AccountBalances>["accounts"];
    accountBalances: Record<string, string>;
    month: ComponentProps<typeof PeriodSummary>["summary"];
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
    dueRecurringTransactions: ComponentProps<typeof NeedsAttention>["recurringTransactions"];
    setup: ComponentProps<typeof NeedsAttention>["setup"];
    topCategories?: ComponentProps<typeof TopCategories>["topCategories"];
    budgets?: ComponentProps<typeof NeedsAttention>["budgets"];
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
            <h1 className="sr-only">Dashboard</h1>

            <div className="flex flex-col gap-3 border border-primary/20 bg-primary/5 p-4 dark:bg-primary/10">
                <TotalBalance balances={balances} owed={owed} combined={combined} />
                <AccountBalances accounts={accounts} balances={accountBalances} />
            </div>

            <PeriodSummary title="This month" comparedTo="vs last month" summary={month} />

            <NeedsAttention
                setup={setup}
                recurringTransactions={dueRecurringTransactions}
                budgets={budgets}
            />

            <RecentTransactions
                transactions={recentTransactions}
                viewAllHref={route("transactions.index", { from: "", to: "" })}
            />

            <TopCategories topCategories={topCategories} totals={month.current} />

            <Link
                href={route("reports.categories.index")}
                className="-mt-2 self-center py-2 text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
                More insights in reports
            </Link>
        </AppLayout>
    );
};

export default Dashboard;
