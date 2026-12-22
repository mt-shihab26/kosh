import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";

import { RiBarChartGroupedLine } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { EmptyState } from "@/components/elements/empty-state";
import { ReportLinks } from "@/components/screens/reports/report-links";
import { ComparisonTable } from "@/components/screens/reports/comparison/table";
import { applyFilters, Filters } from "@/components/screens/reports/comparison/filters";

const ComparisonReport = ({
    comparison,
    categories,
    defaults,
    filters,
}: {
    comparison: Partial<Record<TCurrency, ComponentProps<typeof ComparisonTable>["comparison"]>>;
    categories: ComponentProps<typeof Filters>["categories"];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const entries = Object.entries(comparison) as [
        TCurrency,
        ComponentProps<typeof ComparisonTable>["comparison"],
    ][];
    const parentName =
        categories.find((category) => category.value === filters.category_id)?.name ?? null;

    return (
        <AppLayout
            title="Monthly comparison report"
            breadcrumbs={[
                { title: "Reports", href: route("reports.categories.index") },
                { title: "Monthly comparison", href: route("reports.comparison.index") },
            ]}
        >
            <PageHeader
                title="Reports"
                description="Where your money comes from and where it goes"
            />

            <ReportLinks />

            <Filters filters={filters} defaults={defaults} categories={categories} />

            {entries.length === 0 ? (
                <EmptyState
                    icon={RiBarChartGroupedLine}
                    title={`No ${filters.type === "expense" ? "spending" : "income"} in these months`}
                    description="Pick earlier months or another category"
                />
            ) : (
                entries.map(([currency, table]) => (
                    <ComparisonTable
                        key={currency}
                        currency={currency}
                        comparison={table}
                        parentName={parentName}
                        showCurrency={entries.length > 1}
                        onDrillDown={(category_id) =>
                            applyFilters({ ...filters, category_id }, defaults)
                        }
                    />
                ))
            )}
        </AppLayout>
    );
};

export default ComparisonReport;
