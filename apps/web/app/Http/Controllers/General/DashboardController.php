<?php

namespace App\Http\Controllers\General;

use App\Enums\AccountType;
use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Notifications\ImportFinishedNotification;
use App\Support\Decimal;
use App\Support\Timezone;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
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
            ->withCount('splits')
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

        $balances = $user->balances();
        $owed = $user->balances(...AccountType::liabilities());

        return inertia('general/dashboard', [
            'balances' => $balances,
            'owed' => $owed,
            'combined' => $user->combinedBalance($balances, $owed),
            'accounts' => $user->accounts()->with('logo')->whereNull('archived_at')->orderBy('name')->get(['id', 'name', 'type', 'color', 'icon', 'currency']),
            'accountBalances' => $user->accountBalances(),
            'month' => $this->monthSummary($user, $today),
            'recentTransactions' => $recentTransactions,
            'dueRecurringTransactions' => $dueRecurringTransactions,
            'setup' => $this->setup($user),
            'topCategories' => Inertia::defer(fn (): array => $this->topExpenseCategories($user, $today->copy()->startOfMonth(), $today, 5)),
            'budgets' => Inertia::defer(fn (): array => $this->budgets($user, $today, 5)),
        ]);
    }

    /**
     * Hide the getting started steps on the dashboard for good, on every device.
     */
    public function dismissGuide(Request $request): RedirectResponse
    {
        $request->user()->forceFill(['guide_dismissed_at' => Carbon::now()])->save();

        return back();
    }

    /**
     * Get which of the first steps the user has taken, for the getting started guide, or null once
     * they have dismissed it.
     *
     * Registration already creates the default accounts and categories, so the steps are the ones
     * that still need doing: checking the balances (any account edited, or any transaction, counts),
     * recording a transaction, and setting a budget or importing a CSV.
     *
     * @return array{balances: bool, transaction: bool, plan: bool}|null
     */
    private function setup(User $user): ?array
    {
        if ($user->guide_dismissed_at !== null) {
            return null;
        }

        $hasTransactions = $user->transactions()->exists();

        return [
            'balances' => $hasTransactions || $user->accounts()->whereColumn('updated_at', '>', 'created_at')->exists(),
            'transaction' => $hasTransactions,
            'plan' => $user->budgets()->exists() || $user->notifications()->where('type', ImportFinishedNotification::class)->exists(),
        ];
    }

    /**
     * Get the summary of this month next to the same stretch of last month.
     *
     * Last month is cut at the same point, so on December 15 this month (Dec 1–15) sits next to November 1–15.
     * When the two months hold more than one currency, `combined` adds them up in the user's default
     * currency as well, leaving out currencies with no rate; otherwise it is null.
     *
     * @return array{from: string, to: string, current: array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>, previous: array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>, combined: array{currency: string, current: array{income: numeric-string, expense: numeric-string, net: numeric-string}, previous: array{income: numeric-string, expense: numeric-string, net: numeric-string}, missing: list<string>}|null}
     */
    private function monthSummary(User $user, CarbonInterface $today): array
    {
        $start = $today->copy()->startOfMonth();
        $current = $this->summary($user, $start, $today);
        $previous = $this->summary($user, $start->copy()->subMonthNoOverflow(), $today->copy()->subMonthNoOverflow());

        return [
            'from' => $start->toDateString(),
            'to' => $today->toDateString(),
            'current' => $current,
            'previous' => $previous,
            'combined' => count($current + $previous) > 1 ? $this->combinedSummary($user, $current, $previous) : null,
        ];
    }

    /**
     * Add up two months' per-currency totals in the user's default currency.
     *
     * @param  array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>  $current
     * @param  array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>  $previous
     * @return array{currency: string, current: array{income: numeric-string, expense: numeric-string, net: numeric-string}, previous: array{income: numeric-string, expense: numeric-string, net: numeric-string}, missing: list<string>}
     */
    private function combinedSummary(User $user, array $current, array $previous): array
    {
        $currentInBase = $this->summaryInBase($user, $current);
        $previousInBase = $this->summaryInBase($user, $previous);

        return [
            'currency' => $currentInBase['currency'],
            'current' => $currentInBase['totals'],
            'previous' => $previousInBase['totals'],
            'missing' => array_values(array_unique([...$currentInBase['missing'], ...$previousInBase['missing']])),
        ];
    }

    /**
     * Add up one month's per-currency income and expense in the user's default currency.
     *
     * @param  array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>  $totals
     * @return array{currency: string, totals: array{income: numeric-string, expense: numeric-string, net: numeric-string}, missing: list<string>}
     */
    private function summaryInBase(User $user, array $totals): array
    {
        $income = $user->toBaseCurrency(array_map(fn (array $row): string => $row['income'], $totals));
        $expense = $user->toBaseCurrency(array_map(fn (array $row): string => $row['expense'], $totals));

        return [
            'currency' => $income['currency'],
            'totals' => ['income' => $income['amount'], 'expense' => $expense['amount'], 'net' => bcsub($income['amount'], $expense['amount'], 2)],
            'missing' => $income['missing'],
        ];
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
            ->withCategoryLines()
            ->selectRaw('accounts.currency as currency, '.Transaction::LINE_CATEGORY.' as category_id, sum('.Transaction::LINE_AMOUNT.') as total')
            ->groupByRaw('accounts.currency, '.Transaction::LINE_CATEGORY)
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
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc())
            ->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc());
    }
}
