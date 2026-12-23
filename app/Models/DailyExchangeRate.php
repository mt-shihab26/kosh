<?php

namespace App\Models;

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
}
