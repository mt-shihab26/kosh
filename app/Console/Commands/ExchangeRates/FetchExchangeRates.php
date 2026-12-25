<?php

namespace App\Console\Commands\ExchangeRates;

use App\Models\DailyExchangeRate;
use App\Support\Frankfurter;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Throwable;

#[Signature('exchange-rates:fetch')]
#[Description("Fetch today's exchange rates for the users who keep automatic updates on")]
class FetchExchangeRates extends Command
{
    /**
     * Execute the console command.
     *
     * When the rates can't be fetched nothing is saved, so totals keep using the newest day there is.
     */
    public function handle(Frankfurter $frankfurter): int
    {
        try {
            $rates = $frankfurter->latest();
        } catch (Throwable $exception) {
            report($exception);

            $this->components->error("The exchange rates could not be fetched: {$exception->getMessage()}");

            return self::FAILURE;
        }

        $day = DailyExchangeRate::query()->updateOrCreate(['date' => Carbon::today()], ['rates' => $rates]);

        $this->components->info("Saved the exchange rates of {$day->date->toDateString()}.");

        return self::SUCCESS;
    }
}
