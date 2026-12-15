<?php

namespace App\Models;

use App\Enums\TransactionType;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $account_id
 * @property string|null $category_id
 * @property string|null $transaction_id
 * @property TransactionType $type
 * @property string $amount
 * @property Carbon $occurred_at
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read Account $account
 * @property-read Category|null $category
 * @property-read Transaction|null $transaction
 * @property-read Collection<int, File> $files
 */
#[Fillable(['account_id', 'category_id', 'transaction_id', 'type', 'amount', 'occurred_at', 'description'])]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory, HasUuids;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => TransactionType::class,
            'amount' => 'decimal:2',
            'occurred_at' => 'datetime:Y-m-d\TH:i',
        ];
    }

    /**
     * Delete the transaction's files along with it, and the files of the other side of
     * its transfer, which the database deletes with it.
     */
    protected static function booted(): void
    {
        static::deleting(function (Transaction $transaction): void {
            File::query()
                ->where('fileable_type', Transaction::class)
                ->whereIn('fileable_id', static::where('transaction_id', $transaction->id)->pluck('id')->push($transaction->id))
                ->get()
                ->each->delete();
        });
    }

    /**
     * Get the user that owns the transaction.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the account the money moved in or out of.
     *
     * @return BelongsTo<Account, $this>
     */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    /**
     * Get the category the transaction is filed under.
     *
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the other side of the transfer this transaction belongs to.
     *
     * @return BelongsTo<Transaction, $this>
     */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class, 'transaction_id');
    }

    /**
     * Get every file attached to the transaction.
     *
     * @return MorphMany<File, $this>
     */
    public function files(): MorphMany
    {
        return $this->morphMany(File::class, 'fileable');
    }

    /**
     * Determine if the transaction is one side of a transfer between two accounts.
     */
    public function isTransfer(): bool
    {
        return $this->transaction_id !== null;
    }
}
