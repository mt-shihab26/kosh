import type { TAccountType } from "@/types/enums";
import type { TAccountTypeOption } from "@/types/options";

import { TabsInput } from "@/components/forms/tabs-input";

export const TypeFilter = ({
    value,
    types,
    onChange,
}: {
    value: TAccountType | "";
    types: TAccountTypeOption[];
    onChange: (value: TAccountType | "") => void;
}) => {
    return (
        <TabsInput<TAccountType | "all">
            label="Type"
            hideLabel
            options={[{ value: "all", label: "All types" }, ...types]}
            value={value || "all"}
            onChange={(type) => onChange(type === "all" ? "" : type)}
        />
    );
};
