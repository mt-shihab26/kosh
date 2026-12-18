import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";

import { CheckboxInput } from "@/components/forms/checkbox-input";

export const HideAmountsInput = () => {
    const { isHidden, setHidden } = useHiddenAmounts();

    return (
        <div className="flex flex-col gap-1">
            <CheckboxInput
                name="hide_amounts"
                label="Hide amounts"
                checked={isHidden}
                onChange={setHidden}
            />
            <p className="pl-7 text-sm text-muted-foreground">
                Show "৳••••" instead of every amount, for when someone can see your screen. Saved
                to your account, so it applies on every device.
            </p>
        </div>
    );
};
