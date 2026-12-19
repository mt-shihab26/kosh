<?php

namespace App\Models;

use App\Enums\TransactionType;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $account_id
 * @property string|null $category_id
 * @property string|null $transaction_id
 * @property string|null $recurring_transaction_id
 * @property TransactionType $type
 * @property numeric-string $amount
 * @property Carbon $occurred_at
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 * @property-read Account $account
 * @property-read Category|null $category
 * @property-read Transaction|null $transaction
 * @property-read RecurringTransaction|null $recurringTransaction
 * @property-read Collection<int, File> $files
 * @property-read Collection<int, Tag> $tags
 */
#[Fillable(['account_id', 'category_id', 'transaction_id', 'recurring_transaction_id', 'type', 'amount', 'occurred_at', 'description'])]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory, HasUuids, SoftDeletes;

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
            'occurred_at' => 'datetime',
        ];
    }

    /**
     * Take the other side of a transfer along when a transaction is deleted or restored, matched by
     * the same deleted_at. Files stay until the transaction is deleted for good; then the files of
     * both sides go, and the database deletes the other side.
     */
    protected static function booted(): void
    {
        static::softDeleted(function (Transaction $transaction): void {
            static::query()
                ->where('transaction_id', $transaction->id)
                ->update(['deleted_at' => $transaction->deleted_at]);
        });

        static::restoring(function (Transaction $transaction): void {
            static::onlyTrashed()
                ->where('transaction_id', $transaction->id)
                ->where('deleted_at', $transaction->deleted_at)
                ->update(['deleted_at' => null]);
        });

        static::forceDeleting(function (Transaction $transaction): void {
            File::withTrashed()
                ->where('fileable_type', Transaction::class)
                ->whereIn('fileable_id', static::withTrashed()->where('transaction_id', $transaction->id)->pluck('id')->push($transaction->id))
                ->get()
                ->each->forceDelete();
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
     * Get the recurring transaction the transaction was created from.
     *
     * @return BelongsTo<RecurringTransaction, $this>
     */
    public function recurringTransaction(): BelongsTo
    {
        return $this->belongsTo(RecurringTransaction::class);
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
     * Get the tags on the transaction.
     *
     * @return BelongsToMany<Tag, $this>
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * Replace the transaction's tags with the given names, making the ones the user doesn't have yet.
     *
     * Names are trimmed, and match the user's existing tags whatever their case. For example:
     *
     *     $transaction->syncTagNames(["trip-2026", "Eid"]);
     *
     * @param  array<int, string>  $names
     */
    public function syncTagNames(array $names): void
    {
        $existing = Tag::query()
            ->where('user_id', $this->user_id)
            ->get()
            ->keyBy(fn (Tag $tag): string => mb_strtolower($tag->name));

        $tagIds = collect($names)
            ->map(fn (string $name): string => Tag::normalizeName($name))
            ->filter()
            ->unique(fn (string $name): string => mb_strtolower($name))
            ->map(function (string $name) use ($existing): string {
                $tag = $existing->get(mb_strtolower($name));

                if ($tag === null) {
                    $tag = new Tag(['name' => $name]);
                    $tag->user_id = $this->user_id;
                    $tag->save();
                }

                return $tag->id;
            });

        $this->tags()->sync($tagIds->values()->all());
    }

    /**
     * Determine if the transaction is one side of a transfer between two accounts.
     */
    public function isTransfer(): bool
    {
        return $this->transaction_id !== null;
    }
}
