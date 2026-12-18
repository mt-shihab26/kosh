import type { ComponentProps } from "react";

import { AppLayout } from "@/layouts/app-layout";
import { TotalBalance } from "@/components/elements/total-balance";
import { CashFlowChart } from "@/components/screens/dashboard/cash-flow-chart";
import { PeriodSummary } from "@/components/screens/dashboard/period-summary";
import { RecentTransactions } from "@/components/screens/transactions/recent";
import { TopCategories } from "@/components/screens/dashboard/top-categories";
import { WelcomeGuide } from "@/components/screens/dashboard/welcome-guide";

type TSummary = ComponentProps<typeof PeriodSummary>["summary"];

const Dashboard = ({
    balances,
    summaries,
    recentTransactions,
    setup,
    cashFlow,
    topCategories,
}: {
    balances: ComponentProps<typeof TotalBalance>["balances"];
    summaries: { today: TSummary; week: TSummary; month: TSummary; year: TSummary };
    recentTransactions: ComponentProps<typeof RecentTransactions>["transactions"];
    setup: ComponentProps<typeof WelcomeGuide>["setup"];
    cashFlow?: ComponentProps<typeof CashFlowChart>["cashFlow"];
    topCategories?: ComponentProps<typeof TopCategories>["topCategories"];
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

            <div className="border border-primary/20 bg-primary/5 p-4 dark:bg-primary/10">
                <TotalBalance balances={balances} />
            </div>

            <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 [scrollbar-width:none] *:w-[85%] *:shrink-0 *:snap-start sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:*:w-auto">
                <PeriodSummary
                    title="Today"
                    comparedTo="vs yesterday"
                    summary={summaries.today}
                />
                <PeriodSummary
                    title="This week"
                    comparedTo="vs last week"
                    summary={summaries.week}
                />
                <PeriodSummary
                    title="This month"
                    comparedTo="vs last month"
                    summary={summaries.month}
                />
                <PeriodSummary
                    title="This year"
                    comparedTo="vs last year"
                    summary={summaries.year}
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <CashFlowChart cashFlow={cashFlow} />
                </div>
                <TopCategories topCategories={topCategories} totals={summaries.month.current} />
            </div>

            <RecentTransactions
                transactions={recentTransactions}
                viewAllHref={route("transactions.index", { from: "", to: "" })}
            />
        </AppLayout>
    );
};

export default Dashboard;
