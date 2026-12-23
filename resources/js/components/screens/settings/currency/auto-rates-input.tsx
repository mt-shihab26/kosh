import { useState } from "react";
import { router } from "@inertiajs/react";

import { CheckboxInput } from "@/components/forms/checkbox-input";

export const AutoRatesInput = ({ isAutomatic }: { isAutomatic: boolean }) => {
    const [isSaving, setIsSaving] = useState(false);

    const setAutomatic = (value: boolean): void => {
        router.patch(
            route("currency.auto-rates.update"),
            { auto_exchange_rates: value },
            {
                preserveScroll: true,
                onStart: () => setIsSaving(true),
                onFinish: () => setIsSaving(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-1">
            <CheckboxInput
                name="auto_exchange_rates"
                label="Update rates automatically"
                labelClassName="cursor-pointer"
                checked={isAutomatic}
                onChange={setAutomatic}
                disabled={isSaving}
            />
            <p className="pl-7 text-sm text-muted-foreground">
                Kosh gets new rates every day. Turn this off to set your own.
            </p>
        </div>
    );
};
