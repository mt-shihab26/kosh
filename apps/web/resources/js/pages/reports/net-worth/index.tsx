import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";

import { RiLineChartLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { EmptyState } from "@/components/elements/empty-state";
import { ReportLinks } from "@/components/screens/reports/report-links";
import { Filters } from "@/components/screens/reports/net-worth/filters";
import { NetWorthChart } from "@/components/screens/reports/net-worth/chart";

const NetWorthReport = ({
    netWorth,
    defaults,
    filters,
}: {
    netWorth: Partial<Record<TCurrency, ComponentProps<typeof NetWorthChart>["points"]>>;
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const entries = Object.entries(netWorth) as [
        TCurrency,
        ComponentProps<typeof NetWorthChart>["points"],
    ][];

    return (
        <AppLayout
            title="Net worth report"
            breadcrumbs={[
                { title: "Reports", href: route("reports.categories.index") },
                { title: "Net worth", href: route("reports.net-worth.index") },
            ]}
        >
            <PageHeader
                title="Reports"
                description="Where your money comes from and where it goes"
            />

            <ReportLinks />

            <Filters filters={filters} defaults={defaults} />

            {entries.length === 0 ? (
                <EmptyState
                    icon={RiLineChartLine}
                    title="No accounts yet"
                    description="Add an account to see your net worth over time"
                />
            ) : (
                entries.map(([currency, points]) => (
                    <NetWorthChart
                        key={currency}
                        currency={currency}
                        points={points}
                        showCurrency={entries.length > 1}
                    />
                ))
            )}
        </AppLayout>
    );
};

export default NetWorthReport;
