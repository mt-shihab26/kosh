import type { TAccountType } from "@/types/enums";
import type { TAccountTypeOption } from "@/types/options";

import { TabsInput } from "@/components/forms/tabs-input";

export const AccountTypeFilter = ({
    types,
    value,
    onChange,
}: {
    types: TAccountTypeOption[];
    value: TAccountType | "";
    onChange: (value: TAccountType | "") => void;
}) => {
    return (
        <TabsInput<TAccountType | "all">
            label="Type"
            hideLabel
            listClassName="w-full md:w-fit"
            options={[{ value: "all", label: "All types" }, ...types]}
            value={value || "all"}
            onChange={(type) => onChange(type === "all" ? "" : type)}
        />
    );
};
