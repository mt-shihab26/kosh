<?php

namespace App\Http\Controllers\Settings;

use App\Enums\Currency;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Currency\AppearanceUpdateRequest;
use App\Http\Requests\Settings\Currency\UpdateCurrencyRequest;
use App\Http\Requests\Settings\Currency\UpdateExchangeRatesRequest;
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

        return to_route('currency.edit')->with('success', __('Exchange rates saved.'));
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
