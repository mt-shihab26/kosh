import type { ComponentProps } from "react";

import { useState } from "react";
import { cn } from "@/lib/utils";

import { PeriodSummary } from "@/components/screens/dashboard/period-summary";

type TSummary = ComponentProps<typeof PeriodSummary>["summary"];
type TPeriod = "today" | "week" | "month" | "year";

const periods: { value: TPeriod; label: string; title: string; comparedTo: string }[] = [
    { value: "today", label: "Today", title: "Today", comparedTo: "vs yesterday" },
    { value: "week", label: "Week", title: "This week", comparedTo: "vs last week" },
    { value: "month", label: "Month", title: "This month", comparedTo: "vs last month" },
    { value: "year", label: "Year", title: "This year", comparedTo: "vs last year" },
];

export const PeriodSummaries = ({ summaries }: { summaries: Record<TPeriod, TSummary> }) => {
    const [period, setPeriod] = useState<TPeriod>("month");
    const active = periods.find((item) => item.value === period) ?? periods[2];

    return (
        <>
            <div className="flex flex-col gap-2 sm:hidden">
                <div role="tablist" aria-label="Period" className="flex gap-0.5 bg-muted p-0.5">
                    {periods.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            role="tab"
                            aria-selected={period === item.value}
                            onClick={() => setPeriod(item.value)}
                            className={cn(
                                "h-8 flex-1 cursor-pointer text-sm transition-colors",
                                period === item.value
                                    ? "bg-background font-medium text-primary shadow-xs"
                                    : "text-muted-foreground",
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <PeriodSummary
                    title={active.title}
                    comparedTo={active.comparedTo}
                    summary={summaries[active.value]}
                />
            </div>

            <div className="hidden gap-4 sm:grid sm:grid-cols-2">
                {periods.map((item) => (
                    <PeriodSummary
                        key={item.value}
                        title={item.title}
                        comparedTo={item.comparedTo}
                        summary={summaries[item.value]}
                    />
                ))}
            </div>
        </>
    );
};
