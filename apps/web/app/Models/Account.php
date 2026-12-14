<?php

namespace App\Models;

use App\Enums\AccountType;
use App\Enums\Currency;
use App\Enums\TransactionType;
use App\Support\Decimal;
use Database\Factories\AccountFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $name
 * @property AccountType $type
 * @property numeric-string $opening_balance
 * @property Currency $currency
 * @property string|null $description
 * @property Carbon|null $archived_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read Collection<int, Transaction> $transactions
 */
#[Fillable(['name', 'type', 'opening_balance', 'currency', 'description', 'archived_at'])]
class Account extends Model
{
    /** @use HasFactory<AccountFactory> */
    use HasFactory, HasUuids;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => AccountType::class,
            'opening_balance' => 'decimal:2',
            'currency' => Currency::class,
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the account.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the transactions that moved money in or out of the account.
     *
     * @return HasMany<Transaction, $this>
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the current balance: the opening balance plus income minus expenses.
     */
    public function balance(): string
    {
        $income = Decimal::from($this->transactions()->where('type', TransactionType::Income)->sum('amount'));
        $expense = Decimal::from($this->transactions()->where('type', TransactionType::Expense)->sum('amount'));

        return bcsub(bcadd($this->opening_balance, $income, 2), $expense, 2);
    }
}
