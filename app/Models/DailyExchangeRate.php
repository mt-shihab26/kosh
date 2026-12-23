<?php

namespace App\Models;

use App\Enums\Currency;
use App\Support\Decimal;
use Database\Factories\DailyExchangeRateFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * The exchange rates of one day, fetched automatically and shared by every user: what 1 USD is worth
 * in each other currency.
 *
 * @property string $id
 * @property Carbon $date
 * @property array<string, numeric-string> $rates
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['date', 'rates'])]
class DailyExchangeRate extends Model
{
    /** @use HasFactory<DailyExchangeRateFactory> */
    use HasFactory, HasUuids;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date' => 'date',
            'rates' => 'array',
        ];
    }

    /**
     * Get the rates of the newest day there is, or null before the first fetch.
     */
    public static function newest(): ?self
    {
        return self::query()->orderByDesc('date')->first();
    }

    /**
     * Get how much one unit of each other currency is worth in the given one, worked out through USD
     * and keyed by currency code. A currency the day has no rate for is left out. For example:
     *
     *     $day->ratesTo(Currency::Bdt); // ["USD" => "125.04", "EUR" => "133.7183188963", ...]
     *
     * @return array<string, numeric-string>
     */
    public function ratesTo(Currency $base): array
    {
        $perDollar = [...$this->rates, Currency::Usd->value => '1'];

        if (! isset($perDollar[$base->value])) {
            return [];
        }

        $rates = [];

        foreach (Currency::cases() as $currency) {
            if ($currency !== $base && isset($perDollar[$currency->value])) {
                $rates[$currency->value] = Decimal::rate($perDollar[$base->value], $perDollar[$currency->value]);
            }
        }

        return $rates;
    }
}
