import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { borderedInputClassName } from "@/components/forms/form-field";

type TStatus = "all" | "active" | "archived";

const statusOptions: { value: TStatus; label: string }[] = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "archived", label: "Archived" },
];

export const StatusFilter = ({
    value,
    onChange,
}: {
    value: TStatus;
    onChange: (value: TStatus) => void;
}) => {
    return (
        <Select
            items={statusOptions}
            value={value}
            onValueChange={(status) => onChange(status as TStatus)}
        >
            <SelectTrigger
                aria-label="Status"
                className={`w-full cursor-pointer md:w-44 ${borderedInputClassName}`}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {statusOptions.map((option) => (
                    <SelectItem className="cursor-pointer" key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
