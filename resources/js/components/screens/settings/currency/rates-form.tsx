import type { TCurrency } from "@/types/enums";

import { formatNumber } from "@/lib/formats";

import { useForm } from "@inertiajs/react";

import { Form } from "@/components/forms/form";
import { NumberInput } from "@/components/forms/number-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const RatesForm = ({
    currencies,
    isAutomatic,
}: {
    currencies: {
        value: TCurrency;
        label: string;
        rate: string | null;
        isDefault: boolean;
        isUsed: boolean;
    }[];
    isAutomatic: boolean;
}) => {
    const { data, setData, put, processing, errors } = useForm({
        rates: Object.fromEntries(
            currencies.map((currency) => [currency.value, currency.rate ?? ""]),
        ) as Record<string, string>,
    });

    const submit = (): void => {
        put(route("currency.rates.update"), { preserveScroll: true });
    };

    return (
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
                                {currency.isDefault && <Badge>Default</Badge>}
                                {currency.isUsed && !currency.isDefault && (
                                    <Badge variant="outline">In your accounts</Badge>
                                )}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                1 USD in {currency.value}
                            </span>
                        </div>
                        {isAutomatic ? (
                            <span className="text-sm font-medium tabular-nums">
                                {currency.rate === null
                                    ? "No rate"
                                    : formatNumber(Number(currency.rate), 6)}
                            </span>
                        ) : (
                            <NumberInput
                                label={`1 USD in ${currency.value}`}
                                hideLabel
                                name={`rates.${currency.value}`}
                                className="sm:w-48"
                                decimalScale={10}
                                value={data.rates[currency.value] ?? ""}
                                onChange={(value) =>
                                    setData("rates", { ...data.rates, [currency.value]: value })
                                }
                                error={
                                    errors[`rates.${currency.value}` as keyof typeof errors]
                                }
                                placeholder="No rate"
                            />
                        )}
                    </div>
                ))}
            </div>

            {!isAutomatic && (
                <Button className="cursor-pointer" type="submit" disabled={processing}>
                    {processing && <Spinner />}
                    Save rates
                </Button>
            )}
        </Form>
    );
};
