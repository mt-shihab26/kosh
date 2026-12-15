<?php

namespace App\Models;

use App\Enums\TransactionType;
use Database\Factories\CategoryFactory;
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
 * @property string|null $category_id
 * @property string $name
 * @property string|null $description
 * @property Carbon|null $archived_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read Category|null $category
 * @property-read Collection<int, Category> $categories
 * @property-read Collection<int, Transaction> $transactions
 */
#[Fillable(['category_id', 'name', 'description', 'archived_at'])]
class Category extends Model
{
    /** @use HasFactory<CategoryFactory> */
    use HasFactory, HasUuids;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the category.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the parent category.
     *
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    /**
     * Get the subcategories.
     *
     * @return HasMany<Category, $this>
     */
    public function categories(): HasMany
    {
        return $this->hasMany(Category::class, 'category_id');
    }

    /**
     * Get the transactions filed under the category.
     *
     * @return HasMany<Transaction, $this>
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the income and expense totals of the category, including every category nested under it.
     *
     * Transactions on archived accounts are left out, as if the accounts were deleted.
     *
     * @return array{income: float, expense: float}
     */
    public function totals(): array
    {
        $totals = Transaction::query()
            ->whereIn('category_id', [$this->id, ...$this->descendantIds()])
            ->whereHas('account', fn ($query) => $query->whereNull('archived_at'))
            ->selectRaw('sum(case when type = ? then amount else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when type = ? then amount else 0 end) as expense', [TransactionType::Expense->value])
            ->toBase()
            ->first();

        return [
            'income' => round((float) $totals?->income, 2),
            'expense' => round((float) $totals?->expense, 2),
        ];
    }

    /**
     * Archive every category nested under this one, at any depth, that is not archived yet.
     */
    public function archiveDescendants(): void
    {
        static::whereIn('id', $this->descendantIds())
            ->whereNull('archived_at')
            ->update(['archived_at' => $this->archived_at ?? Carbon::now()]);
    }

    /**
     * Unarchive every category nested under this one, at any depth.
     */
    public function unarchiveDescendants(): void
    {
        static::whereIn('id', $this->descendantIds())
            ->whereNotNull('archived_at')
            ->update(['archived_at' => null]);
    }

    /**
     * Get the categories above this one, from its parent up to the top-level category.
     *
     * The category itself is not included. For example:
     *
     *     Income
     *     └── Salary
     *         └── Bonus
     *             └── Festival Bonus
     *                 └── Eid
     *
     *     $eid->ancestors();           // [Festival Bonus, Bonus, Salary, Income] models
     *     $festivalBonus->ancestors(); // [Bonus, Salary, Income] models
     *     $bonus->ancestors();         // [Salary, Income] models
     *     $salary->ancestors();        // [Income] models
     *     $income->ancestors();        // []
     *
     * @return array<int, Category>
     */
    public function ancestors(): array
    {
        $ancestors = [];
        $parent = $this->category;

        while ($parent !== null) {
            $ancestors[] = $parent;
            $parent = $parent->category;
        }

        return $ancestors;
    }

    /**
     * Get the ids of the categories above this one, from its parent up to the top-level category.
     *
     * The category's own id is not included. For example:
     *
     *     Income
     *     └── Salary
     *         └── Bonus
     *
     *     $bonus->ancestorIds();  // [Salary, Income] ids
     *     $income->ancestorIds(); // []
     *
     * @return array<int, string>
     */
    public function ancestorIds(): array
    {
        $ancestorIds = [];
        $parentId = $this->category_id;

        while ($parentId !== null) {
            $ancestorIds[] = $parentId;
            $parentId = static::whereKey($parentId)->value('category_id');
        }

        return $ancestorIds;
    }

    /**
     * Get the categories nested under this one as a tree, at any depth.
     *
     * Returns the direct subcategories, and each one has its own subcategories loaded
     * in its "categories" relation, all the way down. It runs one query per level. For example:
     *
     *     Income
     *     ├── Salary
     *     │   ├── Basic Pay
     *     │   └── Bonus
     *     └── Business
     *
     *     $income->descendants();
     *     // [
     *     //     Salary {
     *     //         categories: [
     *     //             Basic Pay { categories: [] },
     *     //             Bonus { categories: [] },
     *     //         ],
     *     //     },
     *     //     Business { categories: [] },
     *     // ]
     *
     *     $bonus->descendants(); // []
     *
     * @return array<int, Category>
     */
    public function descendants(): array
    {
        $parents = [$this->id => $this];

        while ($parents !== []) {
            $children = static::whereIn('category_id', array_keys($parents))->get();

            foreach ($parents as $parent) {
                $parent->setRelation('categories', $children->where('category_id', $parent->id)->values());
            }

            $parents = $children->keyBy('id')->all();
        }

        return $this->categories->all();
    }

    /**
     * Get the ids of every category nested under this one, at any depth.
     *
     * The ids come level by level, and the category's own id is not included. For example:
     *
     *     Income
     *     ├── Salary
     *     │   ├── Basic Pay
     *     │   └── Bonus
     *     └── Business
     *
     *     $income->descendantIds(); // [Salary, Business, Basic Pay, Bonus] ids
     *
     * @return array<int, string>
     */
    public function descendantIds(): array
    {
        $descendantIds = [];
        $parentIds = [$this->id];

        while ($parentIds !== []) {
            $parentIds = static::whereIn('category_id', $parentIds)->pluck('id')->all();
            $descendantIds = [...$descendantIds, ...$parentIds];
        }

        return $descendantIds;
    }
}
