import type { ReactNode } from "react";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { RiCloseLine, RiEqualizerLine } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";

export const countActiveFilters = <TFilters extends Record<string, unknown>>(
    filters: TFilters,
    defaults: TFilters,
    ignore: (keyof TFilters)[] = [],
): number => {
    return (Object.keys(defaults) as (keyof TFilters)[]).filter(
        (key) => !ignore.includes(key) && filters[key] !== defaults[key],
    ).length;
};

export const MobileFilters = ({
    search,
    activeCount,
    onClear,
    children,
}: {
    search: ReactNode;
    activeCount: number;
    onClear: () => void;
    children: ReactNode;
}) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="flex gap-2">
            {search}
            <ResponsivePopup
                open={isOpen}
                onOpenChange={setIsOpen}
                title="Filters"
                className="overflow-y-auto"
                trigger={
                    <Button
                        variant="outline"
                        className={cn(
                            "shrink-0 cursor-pointer px-3",
                            activeCount > 0 && "border-primary/40 text-primary hover:text-primary",
                        )}
                    >
                        <RiEqualizerLine className="size-4" />
                        Filters
                        {activeCount > 0 && <span className="tabular-nums">· {activeCount}</span>}
                    </Button>
                }
            >
                <div className="flex flex-col gap-3">{children}</div>
                <div className="flex gap-2">
                    {activeCount > 0 && (
                        <Button
                            variant="outline"
                            className="flex-1 cursor-pointer"
                            onClick={onClear}
                        >
                            <RiCloseLine className="size-4" />
                            Clear
                        </Button>
                    )}
                    <Button className="flex-1 cursor-pointer" onClick={() => setIsOpen(false)}>
                        Done
                    </Button>
                </div>
            </ResponsivePopup>
        </div>
    );
};
