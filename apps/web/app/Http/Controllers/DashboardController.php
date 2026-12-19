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
            'budgets' => Inertia::defer(fn (): array => $this->budgets($user, $today, 5)),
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

        $summaries = [];

        foreach ($periods as $name => [$start, $previous]) {
            $summaries[$name] = [
                'from' => $start->toDateString(),
                'to' => $today->toDateString(),
                'current' => $this->summary($user, $start, $today),
                'previous' => $this->summary($user, $previous($start->copy()), $previous($today->copy())),
            ];
        }

        return $summaries;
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
        $rows = $this->transactionsBetween($user, $from, $to)
            ->selectRaw('accounts.currency as currency')
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as income', [TransactionType::Income->value])
            ->selectRaw('sum(case when transactions.type = ? then transactions.amount else 0 end) as expense', [TransactionType::Expense->value])
            ->groupBy('accounts.currency')
            ->orderBy('accounts.currency')
            ->toBase()
            ->get();

        $summary = [];

        foreach ($rows as $row) {
            $income = Decimal::from($row->income);
            $expense = Decimal::from($row->expense);

            $summary[$row->currency] = ['income' => $income, 'expense' => $expense, 'net' => bcsub($income, $expense, 2)];
        }

        return $summary;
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

        $currencies = array_unique(array_merge(...array_values(array_map(array_keys(...), $summaries))));
        sort($currencies);

        $cashFlow = [];

        foreach ($currencies as $currency) {
            $cashFlow[$currency] = [];

            foreach ($summaries as $month => $summary) {
                $cashFlow[$currency][] = [
                    'month' => $month,
                    'income' => $summary[$currency]['income'] ?? '0.00',
                    'expense' => $summary[$currency]['expense'] ?? '0.00',
                ];
            }
        }

        return $cashFlow;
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

        $totals = [];

        foreach ($rows as $row) {
            $id = $rootOf($row->category_id)->id ?? '';
            $totals[$row->currency][$id] = bcadd($totals[$row->currency][$id] ?? '0.00', Decimal::from($row->total), 2);
        }

        ksort($totals);

        $topCategories = [];

        foreach ($totals as $currency => $categoryTotals) {
            uasort($categoryTotals, fn ($a, $b): int => bccomp($b, $a, 2));

            $topCategories[$currency] = [];

            foreach (array_slice($categoryTotals, 0, $limit, true) as $id => $total) {
                $category = $categories->get($id);

                $topCategories[$currency][] = [
                    'id' => $category?->id,
                    'name' => $category?->name,
                    'color' => $category?->color?->value,
                    'icon' => $category?->icon?->value,
                    'logo' => $category?->logo?->url,
                    'total' => $total,
                ];
            }
        }

        return $topCategories;
    }

    /**
     * Get the user's active budgets that are the most spent in the period today falls in.
     *
     * @return list<array{id: string, amount: string, period: string, currency: string, category: array{id: string, name: string, color: string|null, icon: string|null, logo: string|null}, progress: array{from: string, to: string, spent: numeric-string, remaining: numeric-string, percent: int}}>
     */
    private function budgets(User $user, Carbon $today, int $limit): array
    {
        $budgets = $user->budgets()
            ->with(['category:id,name,color,icon', 'category.logo'])
            ->whereNull('archived_at')
            ->get();

        Category::inheritColors($user, $budgets->pluck('category'));

        $rows = [];

        foreach ($budgets as $budget) {
            $rows[] = [
                'id' => $budget->id,
                'amount' => $budget->amount,
                'period' => $budget->period->value,
                'currency' => $budget->currency->value,
                'category' => [
                    'id' => $budget->category->id,
                    'name' => $budget->category->name,
                    'color' => $budget->category->color?->value,
                    'icon' => $budget->category->icon?->value,
                    'logo' => $budget->category->logo?->url,
                ],
                'progress' => $budget->progress($today),
            ];
        }

        usort($rows, fn ($a, $b): int => $b['progress']['percent'] <=> $a['progress']['percent']);

        return array_slice($rows, 0, $limit);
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
