import type { ComponentProps } from "react";
import type { TCurrency } from "@/types/enums";
import type { TReportCategory } from "@/components/screens/reports/categories/breakdown";

import { RiPieChartLine } from "@remixicon/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { PageHeader } from "@/components/elements/page-header";
import { EmptyState } from "@/components/elements/empty-state";
import { ReportLinks } from "@/components/screens/reports/report-links";
import { Breakdown } from "@/components/screens/reports/categories/breakdown";
import { applyFilters, Filters } from "@/components/screens/reports/categories/filters";

const CategoryReport = ({
    totals,
    categories,
    defaults,
    filters,
}: {
    totals: Partial<Record<TCurrency, TReportCategory[]>>;
    categories: ComponentProps<typeof Filters>["categories"];
    defaults: ComponentProps<typeof Filters>["defaults"];
    filters: ComponentProps<typeof Filters>["filters"];
}) => {
    const entries = Object.entries(totals) as [TCurrency, TReportCategory[]][];
    const parentName =
        categories.find((category) => category.value === filters.category_id)?.name ?? null;
    const noun = filters.type === "expense" ? "spending" : "income";

    return (
        <AppLayout
            title="Categories report"
            breadcrumbs={[
                { title: "Reports", href: route("reports.categories.index") },
                { title: "Categories", href: route("reports.categories.index") },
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
                    icon={RiPieChartLine}
                    title={`No ${noun} in this range`}
                    description="Pick another date range or category"
                />
            ) : (
                entries.map(([currency, rows]) => (
                    <Breakdown
                        key={currency}
                        currency={currency}
                        categories={rows}
                        parentName={parentName}
                        showCurrency={entries.length > 1}
                        onDrillDown={(category_id) =>
                            applyFilters({ ...filters, category_id }, defaults)
                        }
                        transactionsHref={(category_id) =>
                            route("transactions.index", {
                                type: filters.type,
                                category_id,
                                from: filters.from,
                                to: filters.to,
                            })
                        }
                    />
                ))
            )}
        </AppLayout>
    );
};

export default CategoryReport;
