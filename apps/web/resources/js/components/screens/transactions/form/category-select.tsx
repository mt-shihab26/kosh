import type { TCategoryOption } from "@/types/options";

import { formatArchivedLabel } from "@/lib/formats";

import { SelectInput } from "@/components/forms/select-input";

export const CategorySelect = ({
    value,
    categories,
    error,
    onChange,
}: {
    value: string;
    categories: TCategoryOption[];
    error?: string;
    onChange: (value: string) => void;
}) => {
    const path: TCategoryOption[] = [];
    let current = categories.find((category) => category.value === value);

    while (current) {
        path.unshift(current);
        current = categories.find((category) => category.value === current?.parent);
    }

    const isInPath = (category: TCategoryOption): boolean =>
        path.some((selected) => selected.value === category.value);

    const levels = [null, ...path.map((category) => category.value)]
        .map((parentId, depth) => ({
            depth,
            parent: depth === 0 ? null : path[depth - 1],
            options: categories.filter(
                (category) =>
                    category.parent === parentId && (!category.archived || isInPath(category)),
            ),
        }))
        .filter((level) => level.depth === 0 || level.options.length > 0);

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {levels.map(({ depth, parent, options }, index) => (
                <SelectInput
                    key={parent?.value ?? "root"}
                    id={`category-${depth}`}
                    label={parent ? `Inside ${parent.name}` : "Category"}
                    className="sm:min-w-40 sm:flex-1"
                    error={index === levels.length - 1 ? error : undefined}
                    options={[
                        { value: "", label: parent ? "No subcategory" : "No category" },
                        ...options.map((option) => ({
                            value: option.value,
                            label: formatArchivedLabel(option.name, option.archived),
                        })),
                    ]}
                    value={path[depth]?.value ?? ""}
                    onChange={(selected) => onChange(selected || (parent?.value ?? ""))}
                />
            ))}
        </div>
    );
};
