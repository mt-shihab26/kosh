<?php

namespace Database\Seeders;

use App\Models\DailyExchangeRate;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DailyExchangeRateSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Fills in made-up rates for every day since January 1, without asking the exchange rate API. Days
     * that already have rates keep them.
     */
    public function run(): void
    {
        $days = collect(range(0, Carbon::today()->dayOfYear - 1))
            ->map(fn (int $daysAgo): array => DailyExchangeRate::factory()->forDate(Carbon::today()->subDays($daysAgo))->raw())
            ->all();

        DailyExchangeRate::query()->fillAndInsertOrIgnore($days);
    }
}
