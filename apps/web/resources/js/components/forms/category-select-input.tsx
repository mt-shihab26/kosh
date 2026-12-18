import type { TCategoryOption } from "@/types/options";

import { formatArchivedLabel } from "@/lib/formats";

import { SelectInput } from "./select-input";
import { EntityAvatar } from "@/components/elements/entity-avatar";

/**
 * A select of the user's categories, each with its logo or icon on its color, labelled with its full path.
 *
 * Archived categories are left out unless `includeArchived` is set or one is the selected value.
 * Set `nameOnly` to label each category with its own name, for a list of siblings.
 */
export const CategorySelectInput = ({
    id,
    name,
    label,
    hideLabel,
    error,
    className,
    triggerClassName,
    emptyLabel,
    includeArchived = false,
    nameOnly = false,
    categories,
    value,
    onChange,
}: {
    id?: string;
    name?: string;
    label?: string;
    hideLabel?: boolean;
    error?: string;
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
            label: formatArchivedLabel(nameOnly ? category.name : category.label, category.archived),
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
            id={id}
            name={name}
            label={label}
            hideLabel={hideLabel}
            error={error}
            className={className}
            triggerClassName={triggerClassName}
            options={emptyLabel !== undefined ? [{ value: "", label: emptyLabel }, ...options] : options}
            value={value}
            onChange={onChange}
        />
    );
};
