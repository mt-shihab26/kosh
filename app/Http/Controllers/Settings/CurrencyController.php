<?php

namespace App\Http\Controllers\Settings;

use App\Enums\Currency;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Currency\AppearanceUpdateRequest;
use App\Http\Requests\Settings\Currency\UpdateAutoExchangeRatesRequest;
use App\Http\Requests\Settings\Currency\UpdateCurrencyRequest;
use App\Http\Requests\Settings\Currency\UpdateExchangeRatesRequest;
use App\Models\DailyExchangeRate;
use App\Support\Decimal;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class CurrencyController extends Controller
{
    /**
     * Show the user's default currency and what 1 USD is worth in every other currency, with the
     * default currency and the ones their active accounts use first, since totals need those.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $base = $user->currency;

        $day = $user->auto_exchange_rates ? DailyExchangeRate::newest() : null;
        $rates = $user->auto_exchange_rates ? $day?->rates : $user->exchange_rates;

        $used = $user->accounts()
            ->whereNull('archived_at')
            ->distinct()
            ->pluck('currency')
            ->map(fn (Currency $currency): string => $currency->value)
            ->all();

        $currencies = collect(Currency::cases())
            ->reject(fn (Currency $currency): bool => $currency === Currency::Usd)
            ->sortBy(fn (Currency $currency): int => match (true) {
                $currency === $base => 0,
                in_array($currency->value, $used, true) => 1,
                default => 2,
            })
            ->map(fn (Currency $currency): array => [
                'value' => $currency->value,
                'label' => $currency->label(),
                'rate' => $rates[$currency->value] ?? null,
                'isDefault' => $currency === $base,
                'isUsed' => in_array($currency->value, $used, true),
            ])
            ->values()
            ->all();

        return inertia('settings/currency/edit', [
            'base' => $base->value,
            'options' => array_map(
                fn (Currency $currency): array => ['value' => $currency->value, 'label' => $currency->label()],
                Currency::cases(),
            ),
            'currencies' => $currencies,
            'isAutomatic' => $user->auto_exchange_rates,
            'ratesDate' => $day?->date->toDateString(),
        ]);
    }

    /**
     * Update the user's default currency.
     */
    public function update(UpdateCurrencyRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return to_route('currency.edit')->with('success', __('Default currency updated.'));
    }

    /**
     * Save what 1 USD is worth in each currency, removing any left empty.
     */
    public function updateRates(UpdateExchangeRatesRequest $request): RedirectResponse
    {
        $user = $request->user();
        $rates = $user->exchange_rates ?? [];

        foreach ($request->validated('rates') as $currency => $rate) {
            if (! is_numeric($rate)) {
                unset($rates[$currency]);

                continue;
            }

            $rates[$currency] = Decimal::trim(is_string($rate) ? $rate : number_format($rate, 10, '.', ''));
        }

        $user->update(['exchange_rates' => $rates]);

        return to_route('currency.edit')->with('success', __('Exchange rates saved.'));
    }

    /**
     * Turn automatic exchange rates on or off.
     *
     * Turning them off fills in the newest automatic rate for every currency the user has no rate of
     * their own for, so no currency drops out of their totals. Turning them on keeps their own rates.
     */
    public function updateAutoRates(UpdateAutoExchangeRatesRequest $request): RedirectResponse
    {
        $user = $request->user();
        $isAutomatic = $request->boolean('auto_exchange_rates');

        if ($user->auto_exchange_rates && ! $isAutomatic) {
            $user->exchange_rates = [
                ...(DailyExchangeRate::newest()->rates ?? []),
                ...($user->exchange_rates ?? []),
            ];
        }

        $user->auto_exchange_rates = $isAutomatic;
        $user->save();

        return to_route('currency.edit')->with('success', $isAutomatic
            ? __('Exchange rates now update automatically.')
            : __('Automatic updates are off. You can now set your own rates.'));
    }

    /**
     * Update the user's appearance settings, such as whether amounts are hidden.
     */
    public function updateAppearance(AppearanceUpdateRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back();
    }
}
