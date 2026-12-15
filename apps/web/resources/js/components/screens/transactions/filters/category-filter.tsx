import type { TCategoryOption } from "@/types/options";

import { OptionFilter } from "./option-filter";

export const CategoryFilter = ({
    value,
    categories,
    onChange,
}: {
    value: string;
    categories: TCategoryOption[];
    onChange: (value: string) => void;
}) => {
    const path: TCategoryOption[] = [];
    let current = categories.find((category) => category.value === value);

    while (current) {
        path.unshift(current);
        current = categories.find((category) => category.value === current?.parent);
    }

    const levels = [null, ...path.map((category) => category.value)]
        .map((parentId, depth) => ({
            depth,
            parent: depth === 0 ? null : path[depth - 1],
            options: categories.filter((category) => category.parent === parentId),
        }))
        .filter((level) => level.options.length > 0);

    return (
        <>
            {levels.map(({ depth, parent, options }) => (
                <OptionFilter
                    key={parent?.value ?? "root"}
                    label={parent ? `Category in ${parent.name}` : "Category"}
                    allLabel={parent ? `All in ${parent.name}` : "All categories"}
                    value={path[depth]?.value ?? ""}
                    options={options.map((option) => ({
                        value: option.value,
                        label: option.name,
                        archived: option.archived,
                    }))}
                    onChange={(selected) => onChange(selected || (parent?.value ?? ""))}
                />
            ))}
        </>
    );
};
