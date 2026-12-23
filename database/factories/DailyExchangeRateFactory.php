<?php

namespace Database\Factories;

use App\Models\DailyExchangeRate;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<DailyExchangeRate>
 */
class DailyExchangeRateFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'date' => Carbon::today(),
            'rates' => [
                'BDT' => '125.04',
                'EUR' => '0.9351',
                'GBP' => '0.78212',
                'INR' => '92.66',
                'SAR' => '3.75',
                'AED' => '3.6725',
            ],
        ];
    }
}
