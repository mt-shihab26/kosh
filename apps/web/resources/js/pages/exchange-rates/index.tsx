import type { TCurrency } from "@/types/enums";

import { useForm } from "@inertiajs/react";

import { AppLayout } from "@/components/layouts/app-layout";
import { Form } from "@/components/forms/form";
import { NumberInput } from "@/components/forms/number-input";
import { Heading } from "@/components/screens/settings/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const ExchangeRates = ({
    base,
    currencies,
}: {
    base: TCurrency;
    currencies: { value: TCurrency; label: string; rate: string | null; isUsed: boolean }[];
}) => {
    const { data, setData, put, processing, errors } = useForm({
        rates: Object.fromEntries(
            currencies.map((currency) => [currency.value, currency.rate ?? ""]),
        ) as Record<string, string>,
    });

    const submit = (): void => {
        put(route("exchange-rates.update"), { preserveScroll: true });
    };

    return (
        <AppLayout
            title="Exchange rates"
            breadcrumbs={[{ title: "Exchange rates", href: route("exchange-rates.index") }]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Exchange rates</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Exchange rates"
                        description={`What one unit of each currency is worth in ${base}, your default currency. Net worth and other totals use them to add everything up in ${base}. Leave a rate empty to keep that currency separate.`}
                    />

                    <Form onSubmit={submit} className="space-y-6">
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
                                        value={data.rates[currency.value] ?? ""}
                                        onChange={(value) =>
                                            setData("rates", { ...data.rates, [currency.value]: value })
                                        }
                                        error={errors[`rates.${currency.value}` as keyof typeof errors]}
                                        placeholder="No rate"
                                    />
                                </div>
                            ))}
                        </div>

                        <Button className="cursor-pointer" type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Save rates
                        </Button>
                    </Form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default ExchangeRates;
