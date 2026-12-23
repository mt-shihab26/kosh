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
     * Show the user's default currency and the rates of every other currency in it, with the
     * currencies their active accounts use first, since those are the ones totals need.
     */
    public function edit(Request $request): Response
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

        return inertia('settings/currency/edit', [
            'base' => $base->value,
            'options' => array_map(
                fn (Currency $currency): array => ['value' => $currency->value, 'label' => $currency->label()],
                Currency::cases(),
            ),
            'currencies' => $currencies,
            'isAutomatic' => $user->auto_exchange_rates,
            'ratesDate' => $user->auto_exchange_rates ? DailyExchangeRate::newest()?->date->toDateString() : null,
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
     * Save the rates against the user's default currency, removing any left empty.
     */
    public function updateRates(UpdateExchangeRatesRequest $request): RedirectResponse
    {
        $user = $request->user();
        $base = $user->currency->value;
        $rates = $user->exchange_rates[$base] ?? [];

        foreach ($request->validated('rates') as $currency => $rate) {
            if ($currency === $base) {
                continue;
            }

            if (! is_numeric($rate)) {
                unset($rates[$currency]);

                continue;
            }

            $rates[$currency] = Decimal::trim(is_string($rate) ? $rate : number_format($rate, 10, '.', ''));
        }

        $user->update(['exchange_rates' => [...($user->exchange_rates ?? []), $base => $rates]]);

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
        $base = $user->currency->value;
        $isAutomatic = $request->boolean('auto_exchange_rates');

        if ($user->auto_exchange_rates && ! $isAutomatic) {
            $rates = [
                ...$user->exchangeRatesToBase(),
                ...($user->exchange_rates[$base] ?? []),
            ];

            $user->exchange_rates = [...($user->exchange_rates ?? []), $base => $rates];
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
