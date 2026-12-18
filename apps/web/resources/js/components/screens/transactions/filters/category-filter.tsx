import type { TCategoryOption } from "@/types/options";

import { CategorySelectInput } from "@/components/forms/category-select-input";
import { activeFilterClassName } from "@/components/forms/form-field";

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
                <CategorySelectInput
                    key={parent?.value ?? "root"}
                    label={parent ? `Category in ${parent.name}` : "Category"}
                    hideLabel
                    className="md:w-auto"
                    emptyLabel={parent ? `All in ${parent.name}` : "All categories"}
                    includeArchived
                    nameOnly
                    categories={options}
                    triggerClassName={path[depth] ? activeFilterClassName : undefined}
                    value={path[depth]?.value ?? ""}
                    onChange={(selected) => onChange(selected || (parent?.value ?? ""))}
                />
            ))}
        </>
    );
};
