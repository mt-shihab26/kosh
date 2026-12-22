import type { TCurrency } from "@/types/enums";
import type { TCurrencyOption } from "@/types/options";

import { useForm } from "@inertiajs/react";

import { AppLayout } from "@/components/layouts/app-layout";
import { Form } from "@/components/forms/form";
import { NumberInput } from "@/components/forms/number-input";
import { SelectInput } from "@/components/forms/select-input";
import { HideAmountsInput } from "@/components/screens/settings/appearance/hide-amounts-input";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const CurrencyEdit = ({
    base,
    options,
    currencies,
}: {
    base: TCurrency;
    options: TCurrencyOption[];
    currencies: { value: TCurrency; label: string; rate: string | null; isUsed: boolean }[];
}) => {
    const defaultForm = useForm({ currency: base });

    const ratesForm = useForm({
        rates: Object.fromEntries(
            currencies.map((currency) => [currency.value, currency.rate ?? ""]),
        ) as Record<string, string>,
    });

    const submitDefault = (): void => {
        defaultForm.patch(route("currency.update"), { preserveScroll: true });
    };

    const submitRates = (): void => {
        ratesForm.put(route("currency.rates.update"), { preserveScroll: true });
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
                        description={`What one unit of each currency is worth in ${base}, your default currency. Net worth and other totals use them to add everything up in ${base}. Leave a rate empty to keep that currency separate.`}
                    />

                    <Form onSubmit={submitRates} className="space-y-6">
                        <div className="flex flex-col divide-y border">
                            {currencies.map((currency) => (
                                <div
                                    key={currency.value}
                                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <span className="flex items-center gap-2 text-sm font-medium">
                                            {currency.label}
                                            {currency.isUsed && (
                                                <Badge variant="outline">In your accounts</Badge>
                                            )}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            1 {currency.value} in {base}
                                        </span>
                                    </div>
                                    <NumberInput
                                        label={`1 ${currency.value} in ${base}`}
                                        hideLabel
                                        name={`rates.${currency.value}`}
                                        className="sm:w-48"
                                        decimalScale={6}
                                        value={ratesForm.data.rates[currency.value] ?? ""}
                                        onChange={(value) =>
                                            ratesForm.setData("rates", {
                                                ...ratesForm.data.rates,
                                                [currency.value]: value,
                                            })
                                        }
                                        error={
                                            ratesForm.errors[
                                                `rates.${currency.value}` as keyof typeof ratesForm.errors
                                            ]
                                        }
                                        placeholder="No rate"
                                    />
                                </div>
                            ))}
                        </div>

                        <Button
                            className="cursor-pointer"
                            type="submit"
                            disabled={ratesForm.processing}
                        >
                            {ratesForm.processing && <Spinner />}
                            Save rates
                        </Button>
                    </Form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default CurrencyEdit;
