<?php

namespace Database\Factories;

use App\Models\DailyExchangeRate;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<DailyExchangeRate>
 */
class DailyExchangeRateFactory extends Factory
{
    /**
     * What 1 USD is worth in each other currency.
     */
    private const array RATES = [
        'BDT' => '125.04',
        'EUR' => '0.9351',
        'GBP' => '0.78212',
        'INR' => '92.66',
        'SAR' => '3.75',
        'AED' => '3.6725',
    ];

    /**
     * How much lower each rate was a year ago, as a share of it. SAR and AED are not here, since they are
     * fixed to the US dollar.
     */
    private const array YEARLY_RISE = [
        'BDT' => 0.024,
        'EUR' => -0.015,
        'GBP' => -0.01,
        'INR' => 0.03,
    ];

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'date' => Carbon::today(),
            'rates' => self::RATES,
        ];
    }

    /**
     * Indicate that the rates are for the given day. They drift slowly from day to day, and reach the
     * default ones today. For example, 1 USD is about 122 BDT a year ago and 125.04 BDT today.
     */
    public function forDate(CarbonInterface $date): static
    {
        $daysAgo = (int) $date->diffInDays(Carbon::today());

        return $this->state(fn (array $attributes) => [
            'date' => $date,
            'rates' => collect(self::RATES)
                ->map(fn (string $rate, string $currency): string => isset(self::YEARLY_RISE[$currency])
                    ? (string) round((float) $rate * (1 - self::YEARLY_RISE[$currency] * $daysAgo / 365 + 0.002 * sin($daysAgo / 6)), 5)
                    : $rate)
                ->all(),
        ]);
    }
}
