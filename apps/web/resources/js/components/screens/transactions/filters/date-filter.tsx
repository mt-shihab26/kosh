import { borderedInputClassName } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const DateFilter = ({
    label,
    value,
    min,
    max,
    onChange,
}: {
    label: string;
    value: string;
    min?: string;
    max?: string;
    onChange: (value: string) => void;
}) => {
    return (
        <Label className="flex items-center gap-2 font-normal">
            <span className="text-muted-foreground">{label}</span>
            <Input
                type="date"
                className={`w-auto ${borderedInputClassName}`}
                value={value}
                min={min || undefined}
                max={max || undefined}
                onChange={(e) => onChange(e.target.value)}
            />
        </Label>
    );
};
