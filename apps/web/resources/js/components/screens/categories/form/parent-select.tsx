import type { TCategory } from "@/types/models";

import { SelectInput } from "@/components/forms/select-input";

export const ParentSelect = ({
    value,
    categories,
    error,
    onChange,
}: {
    value: string;
    categories: Pick<TCategory, "id" | "name" | "category_id">[];
    error?: string;
    onChange: (value: string) => void;
}) => {
    const path: typeof categories = [];
    let current = categories.find((category) => category.id === value);

    while (current) {
        path.unshift(current);
        current = categories.find((category) => category.id === current?.category_id);
    }

    const levels = [null, ...path.map((category) => category.id)]
        .map((parentId, depth) => ({
            depth,
            parent: depth === 0 ? null : path[depth - 1],
            options: categories.filter((category) => category.category_id === parentId),
        }))
        .filter((level) => level.options.length > 0);

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {levels.map(({ depth, parent, options }, index) => (
                <SelectInput
                    key={parent?.id ?? "root"}
                    id={`parent-${depth}`}
                    label={parent ? `Inside ${parent.name}` : "Parent category"}
                    className="sm:min-w-40 sm:flex-1"
                    error={index === levels.length - 1 ? error : undefined}
                    options={[
                        { value: "", label: parent ? "No subcategory" : "None (top-level)" },
                        ...options.map((option) => ({ value: option.id, label: option.name })),
                    ]}
                    value={path[depth]?.id ?? ""}
                    onChange={(selected) => onChange(selected || (parent?.id ?? ""))}
                />
            ))}
        </div>
    );
};
