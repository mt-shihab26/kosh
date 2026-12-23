<?php

namespace App\Support;

use App\Enums\Currency;

class ExchangeRates
{
    /**
     * Turn rates per 1 USD into how much one unit of each other currency is worth in the given one:
     * its rate divided by the other currency's rate. For example:
     *
     *     ExchangeRates::toBase(['BDT' => '125.04', 'EUR' => '0.9351'], Currency::Bdt);
     *     // ["USD" => "125.04", "EUR" => "133.7183188963"]
     *
     * A currency with no rate is left out. Without a rate for the given currency nothing can be worked
     * out, so the result is empty.
     *
     * @param  array<string, numeric-string>  $usdRates
     * @return array<string, numeric-string>
     */
    public static function toBase(array $usdRates, Currency $base): array
    {
        $usdRates = [Currency::Usd->value => '1', ...$usdRates];

        if (! isset($usdRates[$base->value])) {
            return [];
        }

        $rates = [];

        foreach ($usdRates as $currency => $rate) {
            if ($currency !== $base->value) {
                $rates[$currency] = Decimal::rate($usdRates[$base->value], $rate);
            }
        }

        return $rates;
    }
}
