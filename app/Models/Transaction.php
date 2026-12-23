<?php

namespace App\Models;

use App\Enums\TransactionType;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $user_id
 * @property string $account_id
 * @property string|null $category_id
 * @property string|null $transaction_id
 * @property string|null $recurring_transaction_id
 * @property TransactionType $type
 * @property numeric-string $amount
 * @property numeric-string|null $exchange_rate What 1 unit of the sending currency was worth in the receiving one, on both sides of a transfer between currencies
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
 * @property-read Collection<int, TransactionSplit> $splits
 */
#[Fillable(['account_id', 'category_id', 'transaction_id', 'recurring_transaction_id', 'type', 'amount', 'exchange_rate', 'occurred_at', 'description'])]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * The category of a line, for queries made with withCategoryLines().
     */
    public const string LINE_CATEGORY = 'coalesce(transaction_splits.category_id, transactions.category_id)';

    /**
     * The amount of a line, for queries made with withCategoryLines().
     */
    public const string LINE_AMOUNT = 'coalesce(transaction_splits.amount, transactions.amount)';

    /**
     * How many attachments a transaction can have, counting both sides of a transfer together.
     */
    public const int MAX_ATTACHMENTS = 10;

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
            'exchange_rate' => 'decimal:10',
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
     * Get the parts of a transaction split across categories, largest first.
     *
     * @return HasMany<TransactionSplit, $this>
     */
    public function splits(): HasMany
    {
        return $this->hasMany(TransactionSplit::class)->orderByDesc('amount');
    }

    /**
     * Turn each transaction into the lines it adds up as by category: one for a transaction with a
     * category or none, and one per part for a split one. Read the line's category and amount with
     * LINE_CATEGORY and LINE_AMOUNT. For example:
     *
     *     $user->transactions()->withCategoryLines()
     *         ->selectRaw(Transaction::LINE_CATEGORY.' as category_id, sum('.Transaction::LINE_AMOUNT.') as total')
     *         ->groupByRaw(Transaction::LINE_CATEGORY);
     *
     * @param  Builder<Transaction>  $query
     */
    #[Scope]
    protected function withCategoryLines(Builder $query): void
    {
        $query->leftJoin('transaction_splits', 'transaction_splits.transaction_id', '=', 'transactions.id');
    }

    /**
     * Only the lines in one of these categories, for queries made with withCategoryLines().
     *
     * @param  Builder<Transaction>  $query
     * @param  array<int, string>  $categoryIds
     */
    #[Scope]
    protected function lineInCategories(Builder $query, array $categoryIds): void
    {
        $query->whereIn(DB::raw(self::LINE_CATEGORY), $categoryIds);
    }

    /**
     * Only the transactions with a line in one of these categories, whether their own category or
     * a part's.
     *
     * @param  Builder<Transaction>  $query
     * @param  array<int, string>  $categoryIds
     */
    #[Scope]
    protected function inCategories(Builder $query, array $categoryIds): void
    {
        $query->where(fn (Builder $query) => $query
            ->whereIn('transactions.category_id', $categoryIds)
            ->orWhereHas('splits', fn (Builder $query) => $query->whereIn('category_id', $categoryIds)));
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
