<?php

namespace App\Models;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Icon;
use App\Enums\TransactionType;
use App\Support\Decimal;
use Carbon\CarbonInterface;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection as SupportCollection;
use Illuminate\Support\Facades\Storage;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property string $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property bool $hide_amounts
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Account> $accounts
 * @property-read Collection<int, Category> $categories
 * @property-read Collection<int, Transaction> $transactions
 * @property-read Collection<int, RecurringTransaction> $recurringTransactions
 * @property-read Collection<int, File> $files
 * @property-read Collection<int, Tag> $tags
 */
#[Fillable(['name', 'email', 'password', 'hide_amounts'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasUuids, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'hide_amounts' => 'boolean',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Delete the user's stored files along with them. The database deletes the rows.
     */
    protected static function booted(): void
    {
        static::deleted(function (User $user): void {
            Storage::disk(File::DISK)->deleteDirectory("files/{$user->id}");
        });
    }

    /**
     * Get the accounts owned by the user.
     *
     * @return HasMany<Account, $this>
     */
    public function accounts(): HasMany
    {
        return $this->hasMany(Account::class);
    }

    /**
     * Get the tags the user made.
     *
     * @return HasMany<Tag, $this>
     */
    public function tags(): HasMany
    {
        return $this->hasMany(Tag::class);
    }

    /**
     * Get the categories owned by the user.
     *
     * @return HasMany<Category, $this>
     */
    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    /**
     * Get the transactions owned by the user.
     *
     * @return HasMany<Transaction, $this>
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the recurring transactions owned by the user.
     *
     * @return HasMany<RecurringTransaction, $this>
     */
    public function recurringTransactions(): HasMany
    {
        return $this->hasMany(RecurringTransaction::class);
    }

    /**
     * Get the files the user uploaded.
     *
     * @return HasMany<File, $this>
     */
    public function files(): HasMany
    {
        return $this->hasMany(File::class);
    }

    /**
     * Get the user's latest notifications and how many are unread, for the bell in the header.
     *
     * @return array{unread: int, latest: list<array{id: string, title: string, body: string, url: string|null, read_at: string|null, created_at: string|null}>}
     */
    public function notificationFeed(int $limit = 10): array
    {
        return [
            'unread' => $this->unreadNotifications()->count(),
            'latest' => $this->notifications()
                ->limit($limit)
                ->get()
                ->map(fn (DatabaseNotification $notification): array => [
                    'id' => $notification->id,
                    'title' => $notification->data['title'] ?? '',
                    'body' => $notification->data['body'] ?? '',
                    'url' => $notification->data['url'] ?? null,
                    'read_at' => $notification->read_at?->toJSON(),
                    'created_at' => $notification->created_at?->toJSON(),
                ])
                ->values()
                ->all(),
        ];
    }

    /**
     * Get the total balance of the user's accounts, per currency, optionally only of one account type.
     *
     * Each total is the accounts' opening balances plus their income minus their expenses.
     * Archived accounts are left out, as if they were deleted. For example:
     *
     *     Wallet (cash, BDT, opening 1,000.00)  income 5,000.00  expense 2,000.00  →  4,000.00
     *     bKash  (mfs,  BDT, opening 0.00)      income 1,500.00  expense 500.00    →  1,000.00
     *     City   (bank, USD, opening 200.00)    income 0.00      expense 50.00     →    150.00
     *
     *     $user->balances();                  // ["BDT" => "5000.00", "USD" => "150.00"]
     *     $user->balances(AccountType::Cash); // ["BDT" => "4000.00"]
     *
     * @return array<string, string>
     */
    public function balances(?AccountType $type = null): array
    {
        $movements = $this->transactions()
            ->selectRaw('account_id, sum(case when type = ? then amount else -amount end) as total', [TransactionType::Income->value])
            ->groupBy('account_id');

        return $this->accounts()
            ->leftJoinSub($movements, 'movements', 'movements.account_id', '=', 'accounts.id')
            ->whereNull('accounts.archived_at')
            ->when($type, fn ($q, AccountType $type) => $q->where('accounts.type', $type))
            ->selectRaw('accounts.currency as currency, sum(accounts.opening_balance + coalesce(movements.total, 0)) as total')
            ->groupBy('accounts.currency')
            ->orderBy('accounts.currency')
            ->toBase()
            ->pluck('total', 'currency')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();
    }

    /**
     * Get the current balance of each of the user's accounts, archived ones included, keyed by account id.
     *
     * Each balance is the account's opening balance plus its income minus its expenses. For example:
     *
     *     $user->accountBalances(); // ["9f1c…" => "4000.00", "9f1d…" => "1000.00"]
     *
     * @return array<string, string>
     */
    public function accountBalances(): array
    {
        $movements = $this->transactions()
            ->selectRaw('account_id, sum(case when type = ? then amount else -amount end) as total', [TransactionType::Income->value])
            ->groupBy('account_id');

        return $this->accounts()
            ->leftJoinSub($movements, 'movements', 'movements.account_id', '=', 'accounts.id')
            ->selectRaw('accounts.id as id, accounts.opening_balance + coalesce(movements.total, 0) as total')
            ->toBase()
            ->pluck('total', 'id')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();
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
     *     $user->categoryTotals(TransactionType::Expense, Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'));
     *     // ["BDT" => [
     *     //     ["id" => "…", "name" => "Living", "color" => "blue", "icon" => "home", "logo" => null, "subcategories" => 3, "total" => "1200.00"],
     *     //     ["id" => null, "name" => null, "color" => null, "icon" => null, "logo" => null, "subcategories" => 0, "total" => "300.00"],
     *     // ]]
     *
     * @return array<string, list<array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, subcategories: int, total: numeric-string}>>
     */
    public function categoryTotals(TransactionType $type, ?CarbonInterface $from, ?CarbonInterface $to, ?Category $parent = null): array
    {
        $categories = $this->reportCategories();

        return $this->categorySums($type, $from, $to, $parent)
            ->groupBy('currency')
            ->sortKeys()
            ->map(fn (SupportCollection $rows): array => $rows
                ->groupBy(fn (object $row): string => $this->reportCategoryOf($categories, $row->category_id, $parent)->id ?? '')
                ->map(fn (SupportCollection $rows, string $id): array => [
                    ...$this->describeReportCategory($categories->get($id)),
                    'total' => $rows->reduce(fn (string $sum, object $row): string => bcadd($sum, Decimal::from($row->total), 2), '0.00'),
                ])
                ->sortByDesc(fn (array $category): float => (float) $category['total'])
                ->values()
                ->all())
            ->all();
    }

    /**
     * Get the income or expense totals of the user's categories for each of a number of months, per currency.
     *
     * Categories roll up the same way as in categoryTotals(), and come biggest first over all the months.
     * Months come oldest first, and a month with nothing in a category counts as zero. For example:
     *
     *     $user->monthlyCategoryTotals(TransactionType::Expense, Carbon::parse('2026-11-01'), 2);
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
    public function monthlyCategoryTotals(TransactionType $type, CarbonInterface $from, int $months, ?Category $parent = null): array
    {
        $categories = $this->reportCategories();
        $start = $from->copy()->startOfMonth();
        $keys = [];
        $rows = collect();

        for ($i = 0; $i < $months; $i++) {
            $month = $start->copy()->addMonthsNoOverflow($i);
            $keys[] = $month->format('Y-m');

            $rows = $rows->merge($this->categorySums($type, $month, $month->copy()->endOfMonth(), $parent)
                ->map(fn (object $row): object => (object) [...(array) $row, 'month' => $month->format('Y-m')]));
        }

        $sum = fn (SupportCollection $rows): string => $rows->reduce(fn (string $sum, object $row): string => bcadd($sum, Decimal::from($row->total), 2), '0.00');
        $perMonth = fn (SupportCollection $rows): array => collect($keys)
            ->mapWithKeys(fn (string $month): array => [$month => $sum($rows->where('month', $month))])
            ->all();

        return $rows
            ->groupBy('currency')
            ->sortKeys()
            ->map(fn (SupportCollection $rows): array => [
                'months' => $keys,
                'categories' => $rows
                    ->groupBy(fn (object $row): string => $this->reportCategoryOf($categories, $row->category_id, $parent)->id ?? '')
                    ->map(fn (SupportCollection $rows, string $id): array => [
                        ...$this->describeReportCategory($categories->get($id)),
                        'months' => $perMonth($rows),
                        'total' => $sum($rows),
                    ])
                    ->sortByDesc(fn (array $category): float => (float) $category['total'])
                    ->values()
                    ->all(),
                'totals' => $perMonth($rows),
                'total' => $sum($rows),
            ])
            ->all();
    }

    /**
     * Get the total balance of the user's accounts at the end of each day or month between two dates, both included, per currency.
     *
     * Each balance is the accounts' opening balances plus everything that came in or went out up to the end
     * of that day or month, transfers included, so moving money between two accounts of the same currency
     * changes nothing. Archived accounts are left out, as in balances(). The dates' timezone decides where a
     * day starts. For example:
     *
     *     $user->netWorth(Carbon::parse('2026-10-01'), Carbon::parse('2026-12-19'));
     *     // ["BDT" => [
     *     //     ["date" => "2026-10", "balance" => "3000.00"],
     *     //     ["date" => "2026-11", "balance" => "4500.00"],
     *     //     ["date" => "2026-12", "balance" => "5000.00"],
     *     // ]]
     *
     * @return array<string, list<array{date: string, balance: numeric-string}>>
     */
    public function netWorth(CarbonInterface $from, CarbonInterface $to, bool $isDaily = false): array
    {
        $timezone = $from->getTimezone();
        $format = $isDaily ? 'Y-m-d' : 'Y-m';
        $start = $from->copy()->startOfDay()->utc();
        $end = $to->copy()->addDay()->startOfDay()->utc();
        $signed = 'case when transactions.type = ? then transactions.amount else -transactions.amount end';

        $balances = $this->accounts()
            ->whereNull('archived_at')
            ->selectRaw('currency, sum(opening_balance) as total')
            ->groupBy('currency')
            ->orderBy('currency')
            ->toBase()
            ->pluck('total', 'currency')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();

        $this->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.archived_at')
            ->where('transactions.occurred_at', '<', $start)
            ->selectRaw("accounts.currency as currency, sum({$signed}) as total", [TransactionType::Income->value])
            ->groupBy('accounts.currency')
            ->toBase()
            ->get()
            ->each(function (object $row) use (&$balances): void {
                $balances[$row->currency] = bcadd($balances[$row->currency] ?? '0.00', Decimal::from($row->total), 2);
            });

        $changes = [];

        $this->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.archived_at')
            ->where('transactions.occurred_at', '>=', $start)
            ->where('transactions.occurred_at', '<', $end)
            ->selectRaw("accounts.currency as currency, transactions.occurred_at as occurred_at, {$signed} as amount", [TransactionType::Income->value])
            ->orderBy('transactions.occurred_at')
            ->toBase()
            ->cursor()
            ->each(function (object $row) use (&$changes, $timezone, $format): void {
                $key = Carbon::parse($row->occurred_at, 'UTC')->setTimezone($timezone)->format($format);
                $changes[$row->currency][$key] = bcadd($changes[$row->currency][$key] ?? '0.00', Decimal::from($row->amount), 2);
            });

        $periods = [];
        $period = $isDaily ? $from->copy()->startOfDay() : $from->copy()->startOfMonth();

        while ($period->lte($to)) {
            $periods[] = $period->format($format);
            $period = $isDaily ? $period->addDay() : $period->addMonthNoOverflow();
        }

        ksort($balances);

        return collect($balances)
            ->map(function (string $balance, string $currency) use ($periods, $changes): array {
                return collect($periods)
                    ->map(function (string $date) use (&$balance, $currency, $changes): array {
                        $balance = bcadd($balance, $changes[$currency][$date] ?? '0.00', 2);

                        return ['date' => $date, 'balance' => $balance];
                    })
                    ->all();
            })
            ->all();
    }

    /**
     * Get the sums of the user's income or expense transactions between two dates, both included, grouped by
     * currency and category, optionally only in a category and the categories nested under it.
     *
     * Transfers and transactions on archived accounts are left out. A null date leaves that end open.
     *
     * @return SupportCollection<int, object{currency: string, category_id: string|null, total: mixed}>
     */
    private function categorySums(TransactionType $type, ?CarbonInterface $from, ?CarbonInterface $to, ?Category $parent): SupportCollection
    {
        return $this->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->where('transactions.type', $type)
            ->when($from, fn ($q, CarbonInterface $from) => $q->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc()))
            ->when($to, fn ($q, CarbonInterface $to) => $q->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc()))
            ->when($parent, fn ($q, Category $parent) => $q->whereIn('transactions.category_id', [$parent->id, ...$parent->descendantIds()]))
            ->selectRaw('accounts.currency as currency, transactions.category_id as category_id, sum(transactions.amount) as total')
            ->groupBy('accounts.currency', 'transactions.category_id')
            ->toBase()
            ->get();
    }

    /**
     * Get all of the user's categories for a report, keyed by id, with their logos and subcategory counts.
     *
     * A category with no color of its own gets the color of its nearest ancestor that has one.
     *
     * @return Collection<string, Category>
     */
    private function reportCategories(): Collection
    {
        $categories = $this->categories()
            ->with('logo')
            ->withCount('categories')
            ->get(['id', 'category_id', 'name', 'color', 'icon'])
            ->keyBy('id');

        Category::inheritColors($this, $categories);

        return $categories;
    }

    /**
     * Get the category right under the parent, or a top-level category with no parent, that a category sits in.
     *
     * Null when there is no category, or when it is the parent itself.
     *
     * @param  Collection<string, Category>  $categories
     */
    private function reportCategoryOf(Collection $categories, ?string $id, ?Category $parent): ?Category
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

    /**
     * Describe a category for a report. Null stands for no category, or the parent itself.
     *
     * @return array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, subcategories: int}
     */
    private function describeReportCategory(?Category $category): array
    {
        return [
            'id' => $category?->id,
            'name' => $category?->name,
            'color' => $category?->color?->value,
            'icon' => $category?->icon?->value,
            'logo' => $category?->logo?->url,
            'subcategories' => (int) ($category?->categories_count ?? 0),
        ];
    }

    /**
     * Create the default accounts from config for the user.
     */
    public function createDefaultAccounts(): void
    {
        /** @var array<string, array{type: AccountType, color: Color, icon: Icon, description: string}> $accounts */
        $accounts = config('defaults.accounts');

        foreach ($accounts as $name => $account) {
            $this->accounts()->create([
                'name' => $name,
                'type' => $account['type'],
                'color' => $account['color'],
                'icon' => $account['icon'],
                'description' => $account['description'],
            ]);
        }
    }

    /**
     * Create the default categories from config for the user.
     */
    public function createDefaultCategories(): void
    {
        $this->createCategories(config('defaults.categories'));
    }

    /**
     * Create the given categories, and their nested subcategories, under a parent.
     *
     * @param  array<string, array{color?: Color, icon?: Icon, description: string, categories?: array<string, mixed>}>  $categories
     */
    private function createCategories(array $categories, ?string $parentId = null): void
    {
        foreach ($categories as $name => $category) {
            $created = $this->categories()->create([
                'category_id' => $parentId,
                'name' => $name,
                'color' => $category['color'] ?? null,
                'icon' => $category['icon'] ?? null,
                'description' => $category['description'],
            ]);

            $this->createCategories($category['categories'] ?? [], $created->id);
        }
    }
}
