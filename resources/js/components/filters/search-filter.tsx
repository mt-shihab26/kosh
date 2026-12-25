import { useEffect, useState } from "react";
import { borderedInputClassName } from "@/components/forms/form-field";

import { Input } from "@/components/ui/input";
import { RiSearchLine } from "@remixicon/react";

export const SearchFilter = ({
    label,
    placeholder,
    value,
    onChange,
}: {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}) => {
    const [search, setSearch] = useState(value);
    const [previousValue, setPreviousValue] = useState(value);
    const [sentValue, setSentValue] = useState(value);

    if (value !== previousValue) {
        setPreviousValue(value);

        if (value !== sentValue) {
            setSentValue(value);
            setSearch(value);
        }
    }

    useEffect(() => {
        const trimmed = search.trim();

        if (trimmed === value) {
            return;
        }

        const timeout = setTimeout(() => {
            setSentValue(trimmed);
            onChange(trimmed);
        }, 300);

        return () => clearTimeout(timeout);
    }, [search, value, onChange]);

    return (
        <div className="relative flex-1">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                aria-label={label}
                placeholder={placeholder}
                className={`${borderedInputClassName} pl-9`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
    );
};
