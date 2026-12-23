import type { TCurrency } from "@/types/enums";
import type { TCurrencyOption } from "@/types/options";

import { formatDate } from "@/lib/formats";

import { useForm } from "@inertiajs/react";

import { AppLayout } from "@/components/layouts/app-layout";
import { Form } from "@/components/forms/form";
import { SelectInput } from "@/components/forms/select-input";
import { AutoRatesInput } from "@/components/screens/settings/currency/auto-rates-input";
import { HideAmountsInput } from "@/components/screens/settings/currency/hide-amounts-input";
import { RatesForm } from "@/components/screens/settings/currency/rates-form";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const CurrencyEdit = ({
    base,
    options,
    currencies,
    isAutomatic,
    ratesDate,
}: {
    base: TCurrency;
    options: TCurrencyOption[];
    currencies: {
        value: TCurrency;
        label: string;
        rate: string | null;
        isDefault: boolean;
        isUsed: boolean;
    }[];
    isAutomatic: boolean;
    ratesDate: string | null;
}) => {
    const defaultForm = useForm({ currency: base });

    const submitDefault = (): void => {
        defaultForm.patch(route("currency.update"), { preserveScroll: true });
    };

    return (
        <AppLayout
            title="Currency"
            breadcrumbs={[{ title: "Currency", href: route("currency.edit") }]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Currency</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Default currency"
                        description="The currency totals, reports and budgets are shown in"
                    />

                    <Form onSubmit={submitDefault} className="space-y-6">
                        <SelectInput<TCurrency>
                            label="Default currency"
                            name="currency"
                            options={options}
                            value={defaultForm.data.currency}
                            onChange={(value) => defaultForm.setData("currency", value)}
                            error={defaultForm.errors.currency}
                        />

                        <Button
                            className="cursor-pointer"
                            type="submit"
                            disabled={defaultForm.processing}
                        >
                            {defaultForm.processing && <Spinner />}
                            Save
                        </Button>
                    </Form>
                </div>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Hide amounts"
                        description="Choose whether amounts are shown"
                    />
                    <HideAmountsInput />
                </div>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Exchange rates"
                        description={`What 1 US dollar is worth in each currency. Net worth and other totals use these rates to add everything up in ${base}, your default currency.${isAutomatic ? "" : " Leave a rate empty to keep that currency separate."}`}
                    />

                    <AutoRatesInput isAutomatic={isAutomatic} />

                    {ratesDate !== null && (
                        <p className="text-sm text-muted-foreground">
                            Rates from {formatDate(`${ratesDate}T00:00`)}
                        </p>
                    )}

                    <RatesForm
                        key={String(isAutomatic)}
                        currencies={currencies}
                        isAutomatic={isAutomatic}
                    />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default CurrencyEdit;
