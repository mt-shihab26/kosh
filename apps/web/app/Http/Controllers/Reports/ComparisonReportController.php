<?php

namespace App\Http\Controllers\Reports;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\ComparisonReportRequest;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Decimal;
use App\Support\Timezone;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Carbon;
use Inertia\Response;

class ComparisonReportController extends Controller
{
    /**
     * Show the spending or income of each category month by month, ending at the chosen month.
     */
    public function index(ComparisonReportRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);

        $defaults = [
            'type' => 'expense',
            'category_id' => '',
            'months' => '6',
            'to' => Carbon::today($timezone)->format('Y-m'),
        ];

        $filters = [
            'type' => $validated['type'] ?? $defaults['type'],
            'category_id' => $validated['category_id'] ?? $defaults['category_id'],
            'months' => $validated['months'] ?? $defaults['months'],
            'to' => $validated['to'] ?? $defaults['to'],
        ];

        $parent = $filters['category_id'] ? $request->user()->categories()->whereKey($filters['category_id'])->firstOrFail() : null;
        $months = (int) $filters['months'];
        $from = Carbon::parse("{$filters['to']}-01", $timezone)->subMonthsNoOverflow($months - 1);

        return inertia('reports/comparison/index', [
            'comparison' => $this->monthlyCategoryTotals($request->user(), TransactionType::from($filters['type']), $from, $months, $parent),
            'categories' => Category::optionsFor($request->user()),
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }

    /**
     * Get the income or expense totals of the user's categories for each of a number of months, per currency.
     *
     * Each transaction counts towards the category right under the parent it sits in, or the top-level
     * category with no parent. Transactions with no category, or filed on the parent itself, add up under
     * a null id. Transfers and transactions on archived accounts are left out. Categories come biggest
     * first over all the months, months oldest first, and a month with nothing counts as zero. For example:
     *
     *     $this->monthlyCategoryTotals($user, TransactionType::Expense, Carbon::parse('2026-11-01'), 2, null);
     *     // ["BDT" => [
     *     //     "months" => ["2026-11", "2026-12"],
     *     //     "categories" => [
     *     //         ["id" => "…", "name" => "Living", …, "months" => ["2026-11" => "900.00", "2026-12" => "1200.00"], "total" => "2100.00"],
     *     //     ],
     *     //     "totals" => ["2026-11" => "900.00", "2026-12" => "1200.00"],
     *     //     "total" => "2100.00",
     *     // ]]
     *
     * @return array<string, array{months: list<string>, categories: list<array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, subcategories: int, months: array<string, numeric-string>, total: numeric-string}>, totals: array<string, numeric-string>, total: numeric-string}>
     */
    private function monthlyCategoryTotals(User $user, TransactionType $type, CarbonInterface $from, int $months, ?Category $parent): array
    {
        $categories = $this->categories($user);
        $categoryIds = $parent ? [$parent->id, ...$parent->descendantIds()] : null;
        $start = $from->copy()->startOfMonth();
        $keys = [];
        $totals = [];

        for ($i = 0; $i < $months; $i++) {
            $keys[] = $start->copy()->addMonthsNoOverflow($i)->format('Y-m');
        }

        foreach ($keys as $i => $key) {
            $month = $start->copy()->addMonthsNoOverflow($i);

            $rows = $user->transactions()
                ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
                ->whereNull('accounts.deleted_at')
                ->whereNull('accounts.archived_at')
                ->whereNull('transactions.transaction_id')
                ->where('transactions.type', $type)
                ->where('transactions.occurred_at', '>=', $month->copy()->startOfDay()->utc())
                ->where('transactions.occurred_at', '<', $month->copy()->addMonthNoOverflow()->startOfDay()->utc())
                ->withCategoryLines()
                ->when($categoryIds, fn ($q, array $categoryIds) => $q->lineInCategories($categoryIds))
                ->selectRaw('accounts.currency as currency, '.Transaction::LINE_CATEGORY.' as category_id, sum('.Transaction::LINE_AMOUNT.') as total')
                ->groupByRaw('accounts.currency, '.Transaction::LINE_CATEGORY)
                ->toBase()
                ->get();

            foreach ($rows as $row) {
                $id = $this->categoryUnder($categories, $row->category_id, $parent)->id ?? '';
                $totals[$row->currency][$id] ??= array_fill_keys($keys, '0.00');
                $totals[$row->currency][$id][$key] = bcadd($totals[$row->currency][$id][$key], Decimal::from($row->total), 2);
            }
        }

        ksort($totals);

        $comparison = [];

        foreach ($totals as $currency => $categoryMonths) {
            $monthTotals = array_fill_keys($keys, '0.00');
            $categoryTotals = [];

            foreach ($categoryMonths as $id => $perMonth) {
                $category = $categories->get($id);

                $categoryTotals[] = [
                    'id' => $category?->id,
                    'name' => $category?->name,
                    'color' => $category?->color?->value,
                    'icon' => $category?->icon?->value,
                    'logo' => $category?->logo?->url,
                    'subcategories' => (int) ($category->categories_count ?? 0),
                    'months' => $perMonth,
                    'total' => Decimal::sum($perMonth),
                ];

                foreach ($perMonth as $month => $total) {
                    $monthTotals[$month] = bcadd($monthTotals[$month], $total, 2);
                }
            }

            usort($categoryTotals, fn ($a, $b): int => bccomp($b['total'], $a['total'], 2));

            $comparison[$currency] = [
                'months' => $keys,
                'categories' => $categoryTotals,
                'totals' => $monthTotals,
                'total' => Decimal::sum($monthTotals),
            ];
        }

        return $comparison;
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
