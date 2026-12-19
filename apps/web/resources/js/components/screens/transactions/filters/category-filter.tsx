import type { TCategoryOption } from "@/types/options";

import { formatArchivedLabel } from "@/lib/formats";

import { EntityAvatar } from "@/components/elements/entity-avatar";
import { activeFilterClassName } from "@/components/forms/form-field";
import { SelectInput } from "@/components/forms/select-input";

const CategorySelectInput = ({
    label,
    hideLabel,
    className,
    triggerClassName,
    emptyLabel,
    includeArchived = false,
    nameOnly = false,
    categories,
    value,
    onChange,
}: {
    label?: string;
    hideLabel?: boolean;
    className?: string;
    triggerClassName?: string;
    emptyLabel?: string;
    includeArchived?: boolean;
    nameOnly?: boolean;
    categories: TCategoryOption[];
    value: string;
    onChange: (value: string) => void;
}) => {
    const options = categories
        .filter((category) => includeArchived || !category.archived || category.value === value)
        .map((category) => ({
            value: category.value,
            label: formatArchivedLabel(
                nameOnly ? category.name : category.label,
                category.archived,
            ),
            icon: (
                <EntityAvatar
                    color={category.color}
                    icon={category.icon}
                    logo={category.logo}
                    fallback="tag"
                    className="size-5"
                />
            ),
        }));

    return (
        <SelectInput
            label={label}
            hideLabel={hideLabel}
            className={className}
            triggerClassName={triggerClassName}
            options={
                emptyLabel !== undefined ? [{ value: "", label: emptyLabel }, ...options] : options
            }
            value={value}
            onChange={onChange}
        />
    );
};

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
