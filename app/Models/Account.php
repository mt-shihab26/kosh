<?php

namespace App\Models;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\FileCollection;
use App\Enums\Icon;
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
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $name
 * @property Color|null $color
 * @property Icon|null $icon
 * @property AccountType $type
 * @property numeric-string $opening_balance
 * @property Currency $currency
 * @property string|null $description
 * @property Carbon|null $archived_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 * @property-read Collection<int, Transaction> $transactions
 * @property-read Collection<int, File> $files
 * @property-read File|null $logo
 */
#[Fillable(['name', 'color', 'icon', 'type', 'opening_balance', 'currency', 'description', 'archived_at'])]
class Account extends Model
{
    /** @use HasFactory<AccountFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'color' => Color::class,
            'icon' => Icon::class,
            'type' => AccountType::class,
            'opening_balance' => 'decimal:2',
            'currency' => Currency::class,
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Take the account's recurring transactions along when it is deleted, and bring back the ones
     * deleted with it when it is restored, matched by the same deleted_at, without the dates they
     * missed in the meantime. Its files stay until the account is deleted for good.
     */
    protected static function booted(): void
    {
        static::softDeleted(function (Account $account): void {
            RecurringTransaction::query()
                ->where('account_id', $account->id)
                ->update(['deleted_at' => $account->deleted_at]);
        });

        static::restoring(function (Account $account): void {
            RecurringTransaction::onlyTrashed()
                ->where('account_id', $account->id)
                ->where('deleted_at', $account->deleted_at)
                ->get()
                ->each->restore();
        });

        static::forceDeleting(function (Account $account): void {
            $account->files()->withTrashed()->get()->each->forceDelete();
            $account->transactions()->onlyTrashed()->get()
                ->map(fn (Transaction $transaction): Transaction => $transaction->transaction_id === null
                    ? $transaction
                    : Transaction::withTrashed()->findOrFail($transaction->transaction_id))
                ->each->forceDelete();
            RecurringTransaction::withTrashed()->where('account_id', $account->id)->forceDelete();
        });
    }

    /**
     * Get the user's accounts as options for forms and filters, sorted by name.
     *
     * @return array<int, array{value: string, label: string, currency: string, color: string|null, icon: string|null, logo: string|null, archived: bool}>
     */
    public static function optionsFor(User $user): array
    {
        return $user->accounts()
            ->with('logo')
            ->orderBy('name')
            ->get(['id', 'name', 'color', 'icon', 'currency', 'archived_at'])
            ->map(fn (Account $account): array => [
                'value' => $account->id,
                'label' => $account->name,
                'currency' => $account->currency->value,
                'color' => $account->color?->value,
                'icon' => $account->icon?->value,
                'logo' => $account->logo?->url,
                'archived' => $account->archived_at !== null,
            ])
            ->all();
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
     * Get every file attached to the account.
     *
     * @return MorphMany<File, $this>
     */
    public function files(): MorphMany
    {
        return $this->morphMany(File::class, 'fileable');
    }

    /**
     * Get the account's logo.
     *
     * @return MorphOne<File, $this>
     */
    public function logo(): MorphOne
    {
        return $this->morphOne(File::class, 'fileable')->where('collection', FileCollection::AccountLogos);
    }

    /**
     * Determine if the account has transactions or recurring transactions, whose amounts are
     * counted in its currency, so changing the currency would change what they mean. The ones in the
     * trash count too, since they can be restored.
     */
    public function hasHistory(): bool
    {
        return $this->transactions()->withTrashed()->exists()
            || RecurringTransaction::withTrashed()->where('account_id', $this->id)->exists();
    }

    /**
     * Get the current balance: the opening balance plus income minus expenses.
     *
     * Added up as decimals, the same way as User::balances(), so it never drifts from the accounts list.
     *
     * @return numeric-string
     */
    public function balance(): string
    {
        $movement = $this->transactions()
            ->selectRaw('sum(case when type = ? then amount else -amount end) as total', [TransactionType::Income->value])
            ->toBase()
            ->value('total');

        return bcadd(Decimal::from($this->opening_balance), Decimal::from($movement), 2);
    }
}
