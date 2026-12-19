<?php

namespace App\Http\Controllers;

use App\Enums\Currency;
use App\Http\Requests\ExchangeRates\UpdateExchangeRatesRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class ExchangeRateController extends Controller
{
    /**
     * Show the rates of every other currency in the user's default currency, with the currencies
     * their active accounts use first, since those are the ones totals need.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $base = $user->currency;

        $rates = $user->exchangeRatesToBase();

        $used = $user->accounts()
            ->whereNull('archived_at')
            ->distinct()
            ->pluck('currency')
            ->map(fn (Currency $currency): string => $currency->value)
            ->all();

        $currencies = collect(Currency::cases())
            ->reject(fn (Currency $currency): bool => $currency === $base)
            ->sortBy(fn (Currency $currency): int => in_array($currency->value, $used, true) ? 0 : 1)
            ->map(fn (Currency $currency): array => [
                'value' => $currency->value,
                'label' => $currency->label(),
                'rate' => $rates[$currency->value] ?? null,
                'isUsed' => in_array($currency->value, $used, true),
            ])
            ->values()
            ->all();

        return inertia('exchange-rates/index', [
            'base' => $base->value,
            'currencies' => $currencies,
        ]);
    }

    /**
     * Save the rates against the user's default currency, removing any left empty.
     */
    public function update(UpdateExchangeRatesRequest $request): RedirectResponse
    {
        $user = $request->user();
        $base = $user->currency;

        foreach ($request->validated('rates') as $currency => $rate) {
            if ($currency === $base->value) {
                continue;
            }

            if ($rate === null) {
                $user->exchangeRates()->where('currency', $currency)->where('base_currency', $base)->delete();

                continue;
            }

            $user->exchangeRates()->updateOrCreate(
                ['currency' => $currency, 'base_currency' => $base],
                ['rate' => $rate],
            );
        }

        return to_route('exchange-rates.index')->with('success', __('Exchange rates saved.'));
    }
}
