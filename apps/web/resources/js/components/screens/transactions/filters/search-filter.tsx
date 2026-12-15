import { useEffect, useState } from "react";
import { borderedInputClassName } from "@/components/forms/form-field";

import { Input } from "@/components/ui/input";
import { RiSearchLine } from "@remixicon/react";

export const SearchFilter = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) => {
    const [search, setSearch] = useState(value);
    const [previousValue, setPreviousValue] = useState(value);

    if (value !== previousValue) {
        setPreviousValue(value);
        setSearch(value);
    }

    useEffect(() => {
        if (search === value) {
            return;
        }

        const timeout = setTimeout(() => onChange(search), 300);

        return () => clearTimeout(timeout);
    }, [search, value, onChange]);

    return (
        <div className="relative flex-1">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                aria-label="Search transactions"
                placeholder="Search by description or category"
                className={`${borderedInputClassName} pl-9`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
    );
};
