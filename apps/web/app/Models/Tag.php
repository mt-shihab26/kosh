<?php

namespace App\Models;

use App\Enums\Color;
use App\Enums\TransactionType;
use App\Support\Decimal;
use Database\Factories\TagFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $user_id
 * @property string $name
 * @property Color|null $color
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 * @property-read Collection<int, Transaction> $transactions
 */
#[Fillable(['name', 'color', 'description'])]
class Tag extends Model
{
    /** @use HasFactory<TagFactory> */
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
        ];
    }

    /**
     * Trim a tag name and collapse the spaces inside it, such as " Eid   2026 " into "Eid 2026".
     */
    public static function normalizeName(string $name): string
    {
        return trim(preg_replace('/\s+/u', ' ', $name) ?? $name);
    }

    /**
     * Get the user's tags as options for forms and filters, sorted by name.
     *
     * @return array<int, array{value: string, label: string, color: string|null}>
     */
    public static function optionsFor(User $user): array
    {
        return $user->tags()
            ->orderBy('name')
            ->get(['id', 'name', 'color'])
            ->map(fn (Tag $tag): array => ['value' => $tag->id, 'label' => $tag->name, 'color' => $tag->color?->value])
            ->all();
    }

    /**
     * Get the user that owns the tag.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the transactions the tag is on.
     *
     * @return BelongsToMany<Transaction, $this>
     */
    public function transactions(): BelongsToMany
    {
        return $this->belongsToMany(Transaction::class);
    }

    /**
     * Get the income and expense totals of every one of the user's tags, for each currency, in a
     * single query. For example:
     *
     *     // ["<tag id>" => ["BDT" => ["income" => "5000.00", "expense" => "2000.00"]]]
     *
     * A tag with no transactions is left out. Transfers are left out, since both sides carry the tag
     * and no money comes in or goes out. Transactions on archived accounts are left out too, as if
     * the accounts were deleted.
     *
     * Given $from and $to, only transactions from $from up to, not including, $to count.
     *
     * @return array<string, array<string, array{income: numeric-string, expense: numeric-string}>>
     */
    public static function totalsFor(User $user, ?Carbon $from = null, ?Carbon $to = null): array
    {
        $rows = DB::table('tag_transaction')
            ->join('tags', 'tags.id', '=', 'tag_transaction.tag_id')
            ->whereNull('tags.deleted_at')
            ->join('transactions', 'transactions.id', '=', 'tag_transaction.transaction_id')
            ->whereNull('transactions.deleted_at')
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->where('tags.user_id', $user->id)
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->when($from, fn ($query, Carbon $from) => $query->where('transactions.occurred_at', '>=', $from))
            ->when($to, fn ($query, Carbon $to) => $query->where('transactions.occurred_at', '<', $to))
            ->selectRaw('tag_transaction.tag_id as tag_id, accounts.currency as currency')
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as expense', [TransactionType::Expense->value])
            ->groupBy('tag_transaction.tag_id', 'accounts.currency')
            ->orderBy('accounts.currency')
            ->get();

        $totals = [];

        foreach ($rows as $row) {
            $totals[$row->tag_id][$row->currency] = ['income' => Decimal::from($row->income), 'expense' => Decimal::from($row->expense)];
        }

        return $totals;
    }
}
