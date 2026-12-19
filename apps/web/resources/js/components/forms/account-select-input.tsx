import type { TAccountOption } from "@/types/options";

import { formatArchivedLabel } from "@/lib/formats";

import { SelectInput } from "./select-input";
import { EntityAvatar } from "@/components/elements/entity-avatar";

/**
 * A select of the user's accounts, each with its logo or icon on its color.
 *
 * Archived accounts are left out unless `includeArchived` is set or one is the selected value.
 */
export const AccountSelectInput = ({
    id,
    name,
    label,
    hideLabel,
    error,
    className,
    triggerClassName,
    emptyLabel,
    includeArchived = false,
    accounts,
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
    accounts: TAccountOption[];
    value: string;
    onChange: (value: string) => void;
}) => {
    const options = accounts
        .filter((account) => includeArchived || !account.archived || account.value === value)
        .map((account) => ({
            value: account.value,
            label: formatArchivedLabel(account.label, account.archived),
            icon: (
                <EntityAvatar
                    color={account.color}
                    icon={account.icon}
                    logo={account.logo}
                    fallback="wallet"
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
            options={
                emptyLabel !== undefined ? [{ value: "", label: emptyLabel }, ...options] : options
            }
            value={value}
            onChange={onChange}
        />
    );
};
