<?php

namespace App\Http\Controllers;

use App\Enums\TransactionType;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Decimal;
use App\Support\Timezone;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the dashboard.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $today = Carbon::today(Timezone::of($request));

        $recentTransactions = $user->transactions()
            ->with(['account:id,name,currency', 'category:id,name,color,icon', 'category.logo', 'transaction:id,account_id', 'transaction.account:id,name'])
            ->orderByDesc('occurred_at')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        $dueRecurringTransactions = $user->recurringTransactions()
            ->with(['account:id,name,currency', 'category:id,name,color,icon', 'category.logo'])
            ->whereNotNull('due_at')
            ->whereNull('archived_at')
            ->orderBy('next_on')
            ->get();

        Category::inheritColors($user, $recentTransactions->pluck('category')->merge($dueRecurringTransactions->pluck('category')));

        return inertia('dashboard', [
            'balances' => $user->balances(),
            'accounts' => $user->accounts()->with('logo')->whereNull('archived_at')->orderBy('name')->get(['id', 'name', 'type', 'color', 'icon', 'currency']),
            'accountBalances' => $user->accountBalances(),
            'summaries' => $this->summaries($user, $today),
            'recentTransactions' => $recentTransactions,
            'dueRecurringTransactions' => $dueRecurringTransactions,
            'setup' => $this->setup($user),
            'cashFlow' => Inertia::defer(fn (): array => $this->cashFlow($user, $today, 12)),
            'topCategories' => Inertia::defer(fn (): array => $this->topExpenseCategories($user, $today->copy()->startOfMonth(), $today, 5)),
        ]);
    }

    /**
     * Get which of the first steps the user has taken, for the welcome guide.
     *
     * @return array{account: bool, category: bool, transaction: bool}
     */
    private function setup(User $user): array
    {
        return [
            'account' => $user->accounts()->exists(),
            'category' => $user->categories()->exists(),
            'transaction' => $user->transactions()->exists(),
        ];
    }

    /**
     * Get the summary of today, this week, this month and this year, each next to the same stretch of the period before.
     *
     * The period before is cut at the same point, so on December 15 this month (Dec 1–15) sits next to November 1–15.
     *
     * @return array<string, array{from: string, to: string, current: array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>, previous: array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>}>
     */
    private function summaries(User $user, CarbonInterface $today): array
    {
        $periods = [
            'today' => [$today->copy(), fn (CarbonInterface $date): CarbonInterface => $date->subDay()],
            'week' => [$today->copy()->startOfWeek(), fn (CarbonInterface $date): CarbonInterface => $date->subWeek()],
            'month' => [$today->copy()->startOfMonth(), fn (CarbonInterface $date): CarbonInterface => $date->subMonthNoOverflow()],
            'year' => [$today->copy()->startOfYear(), fn (CarbonInterface $date): CarbonInterface => $date->subYearNoOverflow()],
        ];

        return collect($periods)
            ->map(fn (array $period): array => [
                'from' => $period[0]->toDateString(),
                'to' => $today->toDateString(),
                'current' => $this->summary($user, $period[0], $today),
                'previous' => $this->summary($user, $period[1]($period[0]->copy()), $period[1]($today->copy())),
            ])
            ->all();
    }

    /**
     * Get the income, expense and net of the user's transactions between two dates, both included, per currency.
     *
     * Transfers between the user's own accounts are left out, since no money comes in or goes out,
     * and so are transactions on archived accounts. For example:
     *
     *     $this->summary($user, Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'));
     *     // ["BDT" => ["income" => "5000.00", "expense" => "2000.00", "net" => "3000.00"]]
     *
     * @return array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>
     */
    private function summary(User $user, CarbonInterface $from, CarbonInterface $to): array
    {
        return $this->transactionsBetween($user, $from, $to)
            ->selectRaw('accounts.currency as currency')
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as expense', [TransactionType::Expense->value])
            ->groupBy('accounts.currency')
            ->orderBy('accounts.currency')
            ->toBase()
            ->get()
            ->mapWithKeys(function (object $row): array {
                $income = Decimal::from($row->income);
                $expense = Decimal::from($row->expense);

                return [$row->currency => ['income' => $income, 'expense' => $expense, 'net' => bcsub($income, $expense, 2)]];
            })
            ->all();
    }

    /**
     * Get the income and expense of each of the last months, the current month included, per currency.
     *
     * Months come oldest first, and a month with no transactions counts as zero. For example:
     *
     *     $this->cashFlow($user, Carbon::parse('2026-12-15'), 3);
     *     // ["BDT" => [
     *     //     ["month" => "2026-10", "income" => "0.00", "expense" => "0.00"],
     *     //     ["month" => "2026-11", "income" => "4000.00", "expense" => "1500.00"],
     *     //     ["month" => "2026-12", "income" => "5000.00", "expense" => "2000.00"],
     *     // ]]
     *
     * @return array<string, list<array{month: string, income: numeric-string, expense: numeric-string}>>
     */
    private function cashFlow(User $user, CarbonInterface $today, int $months): array
    {
        $start = $today->copy()->startOfMonth()->subMonthsNoOverflow($months - 1);

        $summaries = [];

        for ($i = 0; $i < $months; $i++) {
            $month = $start->copy()->addMonthsNoOverflow($i);
            $summaries[$month->format('Y-m')] = $this->summary($user, $month, $month->copy()->endOfMonth());
        }

        $currencies = collect($summaries)->flatMap(fn (array $summary): array => array_keys($summary))->unique()->sort()->values();

        return $currencies
            ->mapWithKeys(fn (string $currency): array => [
                $currency => collect($summaries)
                    ->map(fn (array $summary, string $month): array => [
                        'month' => $month,
                        'income' => $summary[$currency]['income'] ?? '0.00',
                        'expense' => $summary[$currency]['expense'] ?? '0.00',
                    ])
                    ->values()
                    ->all(),
            ])
            ->all();
    }

    /**
     * Get the user's biggest expense categories between two dates, both included, per currency.
     *
     * Each expense counts towards the top-level category above it, so spending on "Living › Food › Groceries"
     * adds up under "Living". Expenses with no category add up under a null id. For example:
     *
     *     $this->topExpenseCategories($user, Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'), 2);
     *     // ["BDT" => [
     *     //     ["id" => "…", "name" => "Living", "color" => "blue", "icon" => "home", "logo" => null, "total" => "1200.00"],
     *     //     ["id" => "…", "name" => "Transport", "color" => null, "icon" => null, "logo" => "https://…", "total" => "500.00"],
     *     // ]]
     *
     * @return array<string, list<array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, total: numeric-string}>>
     */
    private function topExpenseCategories(User $user, CarbonInterface $from, CarbonInterface $to, int $limit): array
    {
        $rows = $this->transactionsBetween($user, $from, $to)
            ->where('transactions.type', TransactionType::Expense)
            ->selectRaw('accounts.currency as currency, transactions.category_id as category_id, sum(transactions.amount) as total')
            ->groupBy('accounts.currency', 'transactions.category_id')
            ->toBase()
            ->get();

        $categories = $user->categories()->with('logo')->get(['id', 'category_id', 'name', 'color', 'icon'])->keyBy('id');

        $rootOf = function (?string $id) use ($categories): ?Category {
            $category = $id !== null ? $categories->get($id) : null;

            while ($category?->category_id !== null && $categories->has($category->category_id)) {
                $category = $categories->get($category->category_id);
            }

            return $category;
        };

        return $rows
            ->groupBy('currency')
            ->sortKeys()
            ->map(fn ($rows) => $rows
                ->groupBy(fn (object $row): string => $rootOf($row->category_id)->id ?? '')
                ->map(function ($rows, string $id) use ($categories): array {
                    $total = $rows->reduce(fn (string $sum, object $row): string => bcadd($sum, Decimal::from($row->total), 2), '0.00');

                    $category = $categories->get($id);

                    return [
                        'id' => $category?->id,
                        'name' => $category?->name,
                        'color' => $category?->color?->value,
                        'icon' => $category?->icon?->value,
                        'logo' => $category?->logo?->url,
                        'total' => $total,
                    ];
                })
                ->sortByDesc(fn (array $category): float => (float) $category['total'])
                ->take($limit)
                ->values()
                ->all())
            ->all();
    }

    /**
     * Get the user's transactions between two dates, both included, joined to their accounts.
     *
     * Transfers between the user's own accounts are left out, since no money comes in or goes out,
     * and so are transactions on archived accounts.
     *
     * @return HasMany<Transaction, User>
     */
    private function transactionsBetween(User $user, CarbonInterface $from, CarbonInterface $to): HasMany
    {
        return $user->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc())
            ->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc());
    }
}
