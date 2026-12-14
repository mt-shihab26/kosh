import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import type { TCategory } from "@/types/models";

import { Label } from "@/components/ui/label";

export const ParentSelect = ({
    value,
    categories,
    invalid,
    onChange,
}: {
    value: string;
    categories: Pick<TCategory, "id" | "name" | "category_id">[];
    invalid?: boolean;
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
            {levels.map(({ depth, parent, options }) => {
                const items = [
                    { value: "", label: parent ? "No subcategory" : "None (top-level)" },
                    ...options.map((option) => ({ value: option.id, label: option.name })),
                ];

                return (
                    <div key={parent?.id ?? "root"} className="flex flex-col gap-1 sm:min-w-40 sm:flex-1">
                        <Label id={`parent-${depth}-label`}>
                            {parent ? `Inside ${parent.name}` : "Parent category"}
                        </Label>
                        <Select
                            items={items}
                            value={path[depth]?.id ?? ""}
                            onValueChange={(selected) =>
                                onChange(selected || (parent?.id ?? ""))
                            }
                        >
                            <SelectTrigger
                                className="w-full"
                                aria-labelledby={`parent-${depth}-label`}
                                aria-invalid={invalid ? true : undefined}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {items.map((item) => (
                                    <SelectItem key={item.value || "none"} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                );
            })}
        </div>
    );
};
