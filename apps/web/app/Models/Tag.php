<?php

namespace App\Models;

use App\Enums\Color;
use App\Enums\TransactionType;
use Database\Factories\TagFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $name
 * @property Color|null $color
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read Collection<int, Transaction> $transactions
 */
#[Fillable(['name', 'color', 'description'])]
class Tag extends Model
{
    /** @use HasFactory<TagFactory> */
    use HasFactory, HasUuids;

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
     * Get the income and expense totals of the tagged transactions.
     *
     * Transfers are left out, since both sides carry the tag and no money comes in or goes out.
     * Transactions on archived accounts are left out too, as if the accounts were deleted.
     *
     * @return array{income: float, expense: float}
     */
    public function totals(): array
    {
        $totals = $this->transactions()
            ->whereNull('transactions.transaction_id')
            ->whereHas('account', fn ($query) => $query->whereNull('archived_at'))
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as expense', [TransactionType::Expense->value])
            ->toBase()
            ->first();

        return [
            'income' => round((float) $totals?->income, 2),
            'expense' => round((float) $totals?->expense, 2),
        ];
    }
}
