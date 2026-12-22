<?php

namespace App\Models;

use App\Enums\Currency;
use Database\Factories\ExchangeRateFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * How much one unit of a currency is worth in the user's base currency, entered by hand.
 *
 * A rate is kept per base currency, so changing the base never applies a rate meant for another.
 *
 * @property string $id
 * @property string $user_id
 * @property Currency $currency
 * @property Currency $base_currency
 * @property numeric-string $rate
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 */
#[Fillable(['currency', 'base_currency', 'rate'])]
class ExchangeRate extends Model
{
    /** @use HasFactory<ExchangeRateFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'currency' => Currency::class,
            'base_currency' => Currency::class,
            'rate' => 'decimal:6',
        ];
    }

    /**
     * Get the user that owns the rate.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
