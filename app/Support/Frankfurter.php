<?php

namespace App\Support;

use App\Enums\Currency;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

/**
 * The Frankfurter API, which gives daily reference exchange rates from central banks and other
 * official sources. Only currency codes are sent to it, never anything about a user.
 */
class Frankfurter
{
    /**
     * Get the latest rates: what 1 USD is worth in every other currency the app has, keyed by currency
     * code. It fails instead of returning only some of the rates. For example:
     *
     *     $frankfurter->latest(); // ["BDT" => "125.04", "EUR" => "0.9351", ...]
     *
     * @return array<string, numeric-string>
     *
     * @throws ConnectionException|RequestException|RuntimeException
     */
    public function latest(): array
    {
        $currencies = collect(Currency::cases())
            ->reject(fn (Currency $currency): bool => $currency === Currency::Usd)
            ->map(fn (Currency $currency): string => $currency->value);

        $quotes = Http::baseUrl(config()->string('services.frankfurter.url'))
            ->acceptJson()
            ->connectTimeout(3)
            ->timeout(10)
            ->retry([1000, 5000], 0, fn (Throwable $exception): bool => $exception instanceof ConnectionException
                || ($exception instanceof RequestException
                    && ($exception->response->serverError() || $exception->response->status() === 429)))
            ->get('/rates', ['base' => Currency::Usd->value, 'quotes' => $currencies->implode(',')])
            ->throw()
            ->collect()
            ->where('base', Currency::Usd->value)
            ->pluck('rate', 'quote');

        return $currencies
            ->mapWithKeys(function (string $currency) use ($quotes): array {
                $rate = $quotes->get($currency);

                if (! is_numeric($rate) || (float) $rate <= 0) {
                    throw new RuntimeException("Frankfurter gave no usable rate for {$currency}.");
                }

                return [$currency => Decimal::trim(number_format((float) $rate, 10, '.', ''))];
            })
            ->all();
    }
}
