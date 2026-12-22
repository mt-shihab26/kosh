<?php

namespace App\Http\Controllers\Reports;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\CategoryReportRequest;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Decimal;
use App\Support\Timezone;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Carbon;
use Inertia\Response;

class CategoryReportController extends Controller
{
    /**
     * Show the spending or income of each category over a date range, with the subcategories of the chosen category.
     */
    public function index(CategoryReportRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);
        $today = Carbon::today($timezone);

        $defaults = [
            'type' => 'expense',
            'category_id' => '',
            'from' => $today->copy()->startOfMonth()->toDateString(),
            'to' => $today->toDateString(),
        ];

        $filters = [
            'type' => $validated['type'] ?? $defaults['type'],
            'category_id' => $validated['category_id'] ?? $defaults['category_id'],
            'from' => $request->has('from') ? ($validated['from'] ?? '') : $defaults['from'],
            'to' => $request->has('to') ? ($validated['to'] ?? '') : $defaults['to'],
        ];

        $parent = $filters['category_id'] ? $request->user()->categories()->whereKey($filters['category_id'])->firstOrFail() : null;

        return inertia('reports/categories/index', [
            'totals' => $this->categoryTotals(
                $request->user(),
                TransactionType::from($filters['type']),
                $filters['from'] ? Carbon::parse($filters['from'], $timezone) : null,
                $filters['to'] ? Carbon::parse($filters['to'], $timezone) : null,
                $parent,
            ),
            'categories' => Category::optionsFor($request->user()),
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }

    /**
     * Get the income or expense totals of the user's categories between two dates, both included, per currency.
     *
     * Each transaction counts towards the category right under the parent it sits in, so with no parent
     * spending on "Living › Food › Groceries" adds up under "Living", and with "Living" as the parent it
     * adds up under "Food". Transactions with no category, or filed on the parent itself, add up under a
     * null id. A null date leaves that end open. Transfers and transactions on archived accounts are left
     * out. Categories come biggest first. For example:
     *
     *     $this->categoryTotals($user, TransactionType::Expense, Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'), null);
     *     // ["BDT" => [
     *     //     ["id" => "…", "name" => "Living", "color" => "blue", "icon" => "home", "logo" => null, "subcategories" => 3, "total" => "1200.00"],
     *     //     ["id" => null, "name" => null, "color" => null, "icon" => null, "logo" => null, "subcategories" => 0, "total" => "300.00"],
     *     // ]]
     *
     * @return array<string, list<array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, subcategories: int, total: numeric-string}>>
     */
    private function categoryTotals(User $user, TransactionType $type, ?CarbonInterface $from, ?CarbonInterface $to, ?Category $parent): array
    {
        $categories = $this->categories($user);

        $rows = $user->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->where('transactions.type', $type)
            ->when($from, fn ($q, CarbonInterface $from) => $q->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc()))
            ->when($to, fn ($q, CarbonInterface $to) => $q->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc()))
            ->withCategoryLines()
            ->when($parent, fn ($q, Category $parent) => $q->lineInCategories([$parent->id, ...$parent->descendantIds()]))
            ->selectRaw('accounts.currency as currency, '.Transaction::LINE_CATEGORY.' as category_id, sum('.Transaction::LINE_AMOUNT.') as total')
            ->groupByRaw('accounts.currency, '.Transaction::LINE_CATEGORY)
            ->toBase()
            ->get();

        $totals = [];

        foreach ($rows as $row) {
            $id = $this->categoryUnder($categories, $row->category_id, $parent)->id ?? '';
            $totals[$row->currency][$id] = bcadd($totals[$row->currency][$id] ?? '0.00', Decimal::from($row->total), 2);
        }

        ksort($totals);

        $categoryTotals = [];

        foreach ($totals as $currency => $currencyTotals) {
            uasort($currencyTotals, fn ($a, $b): int => bccomp($b, $a, 2));

            $categoryTotals[$currency] = [];

            foreach ($currencyTotals as $id => $total) {
                $category = $categories->get($id);

                $categoryTotals[$currency][] = [
                    'id' => $category?->id,
                    'name' => $category?->name,
                    'color' => $category?->color?->value,
                    'icon' => $category?->icon?->value,
                    'logo' => $category?->logo?->url,
                    'subcategories' => (int) ($category->categories_count ?? 0),
                    'total' => $total,
                ];
            }
        }

        return $categoryTotals;
    }

    /**
     * Get all of the user's categories, keyed by id, with their logos and subcategory counts.
     *
     * A category with no color of its own gets the color of its nearest ancestor that has one.
     *
     * @return EloquentCollection<string, Category>
     */
    private function categories(User $user): EloquentCollection
    {
        $categories = $user->categories()
            ->with('logo')
            ->withCount('categories')
            ->get(['id', 'category_id', 'name', 'color', 'icon'])
            ->keyBy('id');

        Category::inheritColors($user, $categories);

        return $categories;
    }

    /**
     * Get the category right under the parent, or the top-level category with no parent, that a category sits in.
     *
     * Null when there is no category, or when it is the parent itself.
     *
     * @param  EloquentCollection<string, Category>  $categories
     */
    private function categoryUnder(EloquentCollection $categories, ?string $id, ?Category $parent): ?Category
    {
        if ($id === null || $id === $parent?->id) {
            return null;
        }

        $category = $categories->get($id);

        while ($category !== null && $category->category_id !== $parent?->id && $categories->has($category->category_id)) {
            $category = $categories->get($category->category_id);
        }

        return $category;
    }
}
