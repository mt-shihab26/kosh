import { RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

/**
 * A button that resets the filters to their defaults, shown only while any filter differs from its default.
 */
export const ClearFilter = <TFilters extends Record<string, unknown>>({
    filters,
    defaults,
    onClear,
}: {
    filters: TFilters;
    defaults: TFilters;
    onClear: () => void;
}) => {
    const hasFilters = (Object.keys(defaults) as (keyof TFilters)[]).some(
        (key) => filters[key] !== defaults[key],
    );

    if (!hasFilters) {
        return null;
    }

    return (
        <Button
            className="cursor-pointer text-primary hover:text-primary"
            variant="outline"
            onClick={onClear}
        >
            <RiCloseLine className="size-4" />
            Clear
        </Button>
    );
};
