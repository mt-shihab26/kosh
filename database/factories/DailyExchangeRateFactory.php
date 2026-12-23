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
     * Indicate that the rates are for the given day, each up to 1% away from the default ones. SAR and
     * AED stay the same, since they are fixed to the US dollar.
     */
    public function forDate(CarbonInterface $date): static
    {
        return $this->state(fn (array $attributes) => [
            'date' => $date,
            'rates' => collect(self::RATES)
                ->map(fn (string $rate, string $currency): string => in_array($currency, ['SAR', 'AED'], true)
                    ? $rate
                    : (string) round((float) $rate * fake()->randomFloat(4, 0.99, 1.01), 5))
                ->all(),
        ]);
    }
}
