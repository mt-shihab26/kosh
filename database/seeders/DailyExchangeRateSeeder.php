<?php

namespace Database\Seeders;

use App\Models\DailyExchangeRate;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class DailyExchangeRateSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Fills in made-up rates for every day since January 1, without asking the exchange rate API. Days
     * that already have rates keep them. The rows are inserted together, as the database stores them.
     */
    public function run(): void
    {
        $today = Carbon::today();
        $now = now()->toDateTimeString();
        $rows = [];

        foreach (range(0, $today->dayOfYear - 1) as $daysAgo) {
            $day = DailyExchangeRate::factory()->forDate($today->copy()->subDays($daysAgo))->raw();

            $rows[] = [
                'id' => (string) Str::uuid7(),
                'date' => $day['date']->toDateTimeString(),
                'rates' => json_encode($day['rates']),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DailyExchangeRate::query()->insertOrIgnore($rows);
    }
}
