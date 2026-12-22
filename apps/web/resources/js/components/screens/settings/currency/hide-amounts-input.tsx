import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";

import { CheckboxInput } from "@/components/forms/checkbox-input";
import { Money } from "@/components/elements/money";

export const HideAmountsInput = () => {
    const { isHidden, setHidden } = useHiddenAmounts();

    return (
        <div className="flex flex-col gap-1">
            <CheckboxInput
                name="hide_amounts"
                label="Hide amounts"
                labelClassName="cursor-pointer"
                checked={isHidden}
                onChange={setHidden}
            />
            <p className="pl-7 text-sm text-muted-foreground">
                Mask every amount when someone can see your screen.
            </p>
            <p className="pl-7 text-sm">
                <span className="text-muted-foreground">Preview: </span>
                <span className="font-medium tabular-nums">
                    <Money amount={12450} />
                </span>
            </p>
        </div>
    );
};
