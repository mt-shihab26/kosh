<?php

namespace App\Models;

use App\Enums\Color;
use App\Enums\FileCollection;
use App\Enums\Icon;
use App\Enums\TransactionType;
use App\Support\Decimal;
use Database\Factories\CategoryFactory;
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
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $user_id
 * @property string|null $category_id
 * @property string $name
 * @property Color|null $color
 * @property Icon|null $icon
 * @property string|null $description
 * @property Carbon|null $archived_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 * @property-read Category|null $category
 * @property-read Collection<int, Category> $categories
 * @property-read Collection<int, Transaction> $transactions
 * @property-read Collection<int, Budget> $budgets
 * @property-read Collection<int, File> $files
 * @property-read File|null $logo
 */
#[Fillable(['category_id', 'name', 'color', 'icon', 'description', 'archived_at'])]
class Category extends Model
{
    /** @use HasFactory<CategoryFactory> */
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
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Take the category's budgets along when it is deleted, and bring back the ones deleted with it
     * when it is restored, matched by the same deleted_at. Its files stay until the category is
     * deleted for good, and transactions and deleted subcategories in it then lose it.
     */
    protected static function booted(): void
    {
        static::softDeleted(function (Category $category): void {
            $category->budgets()->update(['deleted_at' => $category->deleted_at]);
        });

        static::restoring(function (Category $category): void {
            $category->budgets()->onlyTrashed()->where('deleted_at', $category->deleted_at)->update(['deleted_at' => null]);
        });

        static::forceDeleting(function (Category $category): void {
            $category->files()->withTrashed()->get()->each->forceDelete();
            $category->transactions()->withTrashed()->update(['category_id' => null]);
            $category->categories()->onlyTrashed()->update(['category_id' => null]);
        });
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
     * Get the budgets that limit spending in the category.
     *
     * @return HasMany<Budget, $this>
     */
    public function budgets(): HasMany
    {
        return $this->hasMany(Budget::class);
    }

    /**
     * Get every file attached to the category.
     *
     * @return MorphMany<File, $this>
     */
    public function files(): MorphMany
    {
        return $this->morphMany(File::class, 'fileable');
    }

    /**
     * Get the category's logo.
     *
     * @return MorphOne<File, $this>
     */
    public function logo(): MorphOne
    {
        return $this->morphOne(File::class, 'fileable')->where('collection', FileCollection::CategoryLogos);
    }

    /**
     * Give each category with no color of its own the color of its nearest ancestor that has one.
     *
     * Loads all of the user's categories once and walks up from there. The categories only need
     * their id loaded. For example:
     *
     *     Living (green)
     *     └── Food
     *         └── Groceries
     *
     *     Category::inheritColors($user, [$groceries]);
     *     $groceries->color; // Color::Green
     *
     * @param  iterable<int, Category|null>  $categories
     */
    public static function inheritColors(User $user, iterable $categories): void
    {
        $uncolored = collect($categories)->filter(fn (?Category $category): bool => $category !== null && $category->color === null);

        if ($uncolored->isEmpty()) {
            return;
        }

        $all = $user->categories()->toBase()->get(['id', 'category_id', 'color'])->keyBy('id');

        foreach ($uncolored as $category) {
            $parentId = $all->get($category->id)?->category_id;

            while ($parentId !== null && $all->has($parentId)) {
                if ($all[$parentId]->color !== null) {
                    $category->color = Color::from($all[$parentId]->color);

                    break;
                }

                $parentId = $all[$parentId]->category_id;
            }
        }
    }

    /**
     * Get the user's categories as options for forms and filters, labelled with their full path
     * such as "Lifestyle › Eating Out", sorted by that path.
     *
     * A category with no color of its own gets the color of its nearest ancestor that has one.
     *
     * @return array<int, array{value: string, label: string, name: string, parent: string|null, color: string|null, icon: string|null, logo: string|null, archived: bool}>
     */
    public static function optionsFor(User $user): array
    {
        $all = $user->categories()
            ->with('logo')
            ->get(['id', 'name', 'category_id', 'color', 'icon', 'archived_at'])
            ->keyBy('id');

        return $all
            ->map(function (Category $category) use ($all): array {
                $names = [$category->name];
                $color = $category->color;
                $parentId = $category->category_id;

                while ($parentId !== null && $all->has($parentId)) {
                    array_unshift($names, $all[$parentId]->name);
                    $color ??= $all[$parentId]->color;
                    $parentId = $all[$parentId]->category_id;
                }

                return [
                    'value' => $category->id,
                    'label' => implode(' › ', $names),
                    'name' => $category->name,
                    'parent' => $category->category_id,
                    'color' => $color?->value,
                    'icon' => $category->icon?->value,
                    'logo' => $category->logo?->url,
                    'archived' => $category->archived_at !== null,
                ];
            })
            ->sortBy('label', SORT_NATURAL | SORT_FLAG_CASE)
            ->values()
            ->all();
    }

    /**
     * Get the income and expense totals of every one of the user's categories, each including the
     * categories nested under it, for each currency, in a single query. For example:
     *
     *     // ["<category id>" => ["BDT" => ["income" => "5000.00", "expense" => "2000.00"]]]
     *
     * A category with no transactions is left out. Transactions on archived accounts are left out,
     * as if the accounts were deleted.
     *
     * Given $from and $to, only transactions from $from up to, not including, $to count.
     *
     * @return array<string, array<string, array{income: numeric-string, expense: numeric-string}>>
     */
    public static function totalsFor(User $user, ?Carbon $from = null, ?Carbon $to = null): array
    {
        $rows = $user->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->when($from, fn ($query, Carbon $from) => $query->where('transactions.occurred_at', '>=', $from))
            ->when($to, fn ($query, Carbon $to) => $query->where('transactions.occurred_at', '<', $to))
            ->whereNull('accounts.archived_at')
            ->withCategoryLines()
            ->whereNotNull(DB::raw(Transaction::LINE_CATEGORY))
            ->selectRaw(Transaction::LINE_CATEGORY.' as category_id, accounts.currency as currency')
            ->selectRaw('sum(case when transactions.type = ? then '.Transaction::LINE_AMOUNT.' else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when transactions.type = ? then '.Transaction::LINE_AMOUNT.' else 0 end) as expense', [TransactionType::Expense->value])
            ->groupByRaw(Transaction::LINE_CATEGORY.', accounts.currency')
            ->toBase()
            ->get();

        $parentIds = $user->categories()->toBase()->pluck('category_id', 'id');
        $totals = [];

        foreach ($rows as $row) {
            $income = Decimal::from($row->income);
            $expense = Decimal::from($row->expense);
            $categoryId = $row->category_id;
            $seen = [];

            while ($categoryId !== null && ! isset($seen[$categoryId])) {
                $seen[$categoryId] = true;
                $current = $totals[$categoryId][$row->currency] ?? ['income' => '0.00', 'expense' => '0.00'];

                $totals[$categoryId][$row->currency] = [
                    'income' => bcadd($current['income'], $income, 2),
                    'expense' => bcadd($current['expense'], $expense, 2),
                ];

                $categoryId = $parentIds[$categoryId] ?? null;
            }
        }

        foreach ($totals as &$currencies) {
            ksort($currencies);
        }

        unset($currencies);

        return $totals;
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
