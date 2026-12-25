<?php

namespace App\Models;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\Icon;
use App\Enums\TransactionType;
use App\Http\Controllers\Settings\NotificationController;
use App\Support\Decimal;
use App\Support\ExchangeRates;
use Carbon\CarbonInterface;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use NotificationChannels\WebPush\HasPushSubscriptions;

/**
 * @property string $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property bool $hide_amounts
 * @property Currency $currency
 * @property string $timezone The browser's timezone, such as "Asia/Dhaka", for notifications sent while the user is away
 * @property bool $auto_exchange_rates
 * @property array<string, numeric-string>|null $exchange_rates What 1 USD is worth in each currency, entered by the user
 * @property array<string, array<string, bool>>|null $notification_preferences The channels the user turned on or off, by notification type
 * @property Carbon|null $summarized_month The last month the user got a summary of
 * @property Carbon|null $guide_dismissed_at
 * @property Carbon|null $welcomed_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read Collection<int, Account> $accounts
 * @property-read Collection<int, Category> $categories
 * @property-read Collection<int, Transaction> $transactions
 * @property-read Collection<int, RecurringTransaction> $recurringTransactions
 * @property-read Collection<int, Budget> $budgets
 * @property-read Collection<int, File> $files
 * @property-read Collection<int, Tag> $tags
 */
#[Fillable(['name', 'email', 'password', 'hide_amounts', 'currency', 'auto_exchange_rates', 'exchange_rates', 'notification_preferences'])]
#[Hidden(['password', 'exchange_rates', 'notification_preferences', 'summarized_month', 'welcomed_at', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasPushSubscriptions, HasUuids, Notifiable, PasskeyAuthenticatable, SoftDeletes, TwoFactorAuthenticatable;

    /**
     * The default values of the user's attributes, matching the database defaults so a user that was
     * just created has them too.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'currency' => Currency::Bdt->value,
        'timezone' => 'UTC',
        'auto_exchange_rates' => true,
    ];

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
            'currency' => Currency::class,
            'auto_exchange_rates' => 'boolean',
            'exchange_rates' => 'array',
            'notification_preferences' => 'array',
            'summarized_month' => 'date:Y-m-d',
            'guide_dismissed_at' => 'datetime',
            'welcomed_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Delete all the user's data and stored files when they are deleted for good. A soft-deleted user
     * keeps everything, hidden, since they can no longer log in, until the users:prune command
     * deletes them for good 90 days later.
     */
    protected static function booted(): void
    {
        static::forceDeleting(function (User $user): void {
            $user->deleteAllData();
        });

        static::forceDeleted(function (User $user): void {
            Storage::disk(File::DISK)->deleteDirectory("files/{$user->id}");
        });
    }

    /**
     * Delete every row the user owns in every table, deleted ones included, without waiting on
     * the database's cascades: notifications and sessions have none.
     *
     * Rows that others point to go after them: tag links before tags and transactions, transactions
     * before accounts, categories and recurring transactions, and subcategories are detached from
     * their parents first, since the database refuses to delete a category that still has some.
     */
    public function deleteAllData(): void
    {
        $transactionIds = Transaction::withTrashed()->where('user_id', $this->id)->select('id');

        DB::table('tag_transaction')->whereIn('transaction_id', $transactionIds)->delete();
        Transaction::withTrashed()->where('user_id', $this->id)->whereNotNull('transaction_id')->forceDelete();
        Transaction::withTrashed()->where('user_id', $this->id)->forceDelete();
        RecurringTransaction::withTrashed()->where('user_id', $this->id)->forceDelete();
        Budget::withTrashed()->where('user_id', $this->id)->forceDelete();
        Category::withTrashed()->where('user_id', $this->id)->update(['category_id' => null]);
        Category::withTrashed()->where('user_id', $this->id)->forceDelete();
        Tag::withTrashed()->where('user_id', $this->id)->forceDelete();
        Account::withTrashed()->where('user_id', $this->id)->forceDelete();
        File::withTrashed()->where('user_id', $this->id)->forceDelete();
        $this->passkeys()->delete();
        $this->notifications()->delete();
        $this->pushSubscriptions()->delete();
        DB::table('password_reset_tokens')->where('email', $this->email)->delete();
        DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'))
            ->where('user_id', $this->id)
            ->delete();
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
     * Get the budgets owned by the user.
     *
     * @return HasMany<Budget, $this>
     */
    public function budgets(): HasMany
    {
        return $this->hasMany(Budget::class);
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
     * Get how much space the user's files take up, in bytes, the ones in the trash included.
     */
    public function storageUsed(): int
    {
        return (int) $this->files()->withTrashed()->sum('size');
    }

    /**
     * Get the user's latest notifications and how many are unread, for the bell in the header.
     *
     * @return array{unread: int, latest: list<array{id: string, title: string, body: string, url: string|null, read_at: string|null, created_at: string|null}>}
     */
    public function notificationFeed(int $limit = 10): array
    {
        $latest = [];

        foreach ($this->notifications()->limit($limit)->get() as $notification) {
            $latest[] = [
                'id' => $notification->id,
                'title' => Arr::string($notification->data, 'title', ''),
                'body' => Arr::string($notification->data, 'body', ''),
                'url' => isset($notification->data['url']) ? Arr::string($notification->data, 'url') : null,
                'read_at' => $notification->read_at?->toJSON(),
                'created_at' => $notification->created_at?->toJSON(),
            ];
        }

        return [
            'unread' => $this->unreadNotifications()->count(),
            'latest' => $latest,
        ];
    }

    /**
     * Get the total balance of the user's accounts, per currency, optionally only of the given account types.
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
     * Credit cards and loans count with their balance, which is negative while money is owed, so the
     * total of all accounts is the user's net worth.
     *
     * @return array<string, numeric-string>
     */
    public function balances(AccountType ...$types): array
    {
        $movements = $this->transactions()
            ->selectRaw('account_id, sum(case when type = ? then amount else -amount end) as total', [TransactionType::Income->value])
            ->groupBy('account_id')
            ->toBase();

        return $this->accounts()
            ->leftJoinSub($movements, 'movements', 'movements.account_id', '=', 'accounts.id')
            ->whereNull('accounts.archived_at')
            ->when($types, fn ($q, array $types) => $q->whereIn('accounts.type', $types))
            ->selectRaw('accounts.currency as currency, sum(accounts.opening_balance + coalesce(movements.total, 0)) as total')
            ->groupBy('accounts.currency')
            ->orderBy('accounts.currency')
            ->toBase()
            ->pluck('total', 'currency')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();
    }

    /**
     * Get the rates that turn other currencies into the user's default currency (the "base"). Each
     * rate is what 1 unit of that currency is worth in the default one, so an amount times its rate
     * is the amount in the default currency. For example, with BDT as the default currency:
     *
     *     $user->exchangeRatesToBase(); // ["USD" => "125.04", "EUR" => "133.7183188963"]
     *     // 1 USD = 125.04 BDT, so 10 USD = 1,250.40 BDT
     *
     * With automatic updates on, the rates come from the newest day in daily_exchange_rates. With them
     * off, they are the ones the user entered. Both are stored per 1 USD, so ExchangeRates::toBase()
     * works them out for the default currency.
     *
     * The default currency itself is not in the list, since it needs no conversion. Neither is a
     * currency with no rate. If the default currency has no rate, the list is empty.
     *
     * @return array<string, numeric-string>
     */
    public function exchangeRatesToBase(): array
    {
        $usdRates = $this->auto_exchange_rates ? DailyExchangeRate::newest()?->rates : $this->exchange_rates;

        return ExchangeRates::toBase($usdRates ?? [], $this->currency);
    }

    /**
     * Add up amounts in several currencies as one amount in the user's default currency, using the
     * rates from exchangeRatesToBase(). A currency with no rate is left out of the total and listed as
     * missing, so the caller can show it separately. For example, with 1 USD = 121.50 BDT:
     *
     *     $user->toBaseCurrency(["BDT" => "1000.00", "USD" => "10.00", "EUR" => "5.00"]);
     *     // ["currency" => "BDT", "amount" => "2215.00", "missing" => ["EUR"]]
     *
     * Pass the rates from exchangeRatesToBase() when converting many amounts, to read them only once.
     *
     * @param  array<string, numeric-string>  $amounts
     * @param  array<string, numeric-string>|null  $rates
     * @return array{currency: string, amount: numeric-string, missing: list<string>}
     */
    public function toBaseCurrency(array $amounts, ?array $rates = null): array
    {
        $base = $this->currency->value;
        $rates ??= $this->exchangeRatesToBase();

        $total = '0.00';
        $missing = [];

        foreach ($amounts as $currency => $amount) {
            if ($currency === $base) {
                $total = bcadd($total, $amount, 2);
            } elseif (isset($rates[$currency])) {
                $total = bcadd($total, Decimal::multiply($amount, $rates[$currency]), 2);
            } else {
                $missing[] = $currency;
            }
        }

        return ['currency' => $base, 'amount' => $total, 'missing' => $missing];
    }

    /**
     * Get the user's balances, and what they owe, as one figure in their default currency, for when
     * their accounts hold more than one currency. Null with one currency or none, since the balances
     * already are one figure then. Currencies with no rate are listed as missing. For example:
     *
     *     $user->combinedBalance(["BDT" => "5000.00", "USD" => "10.00"], ["BDT" => "-1000.00"]);
     *     // ["currency" => "BDT", "balance" => "6215.00", "owed" => "-1000.00", "missing" => []]
     *
     * @param  array<string, numeric-string>  $balances
     * @param  array<string, numeric-string>  $owed
     * @return array{currency: string, balance: numeric-string, owed: numeric-string, missing: list<string>}|null
     */
    public function combinedBalance(array $balances, array $owed = []): ?array
    {
        if (count($balances) < 2) {
            return null;
        }

        $balance = $this->toBaseCurrency($balances);

        return [
            'currency' => $balance['currency'],
            'balance' => $balance['amount'],
            'owed' => $this->toBaseCurrency(array_diff_key($owed, array_flip($balance['missing'])))['amount'],
            'missing' => $balance['missing'],
        ];
    }

    /**
     * Get the current balance of each of the user's accounts, archived ones included, keyed by account id.
     *
     * Each balance is the account's opening balance plus its income minus its expenses. For example:
     *
     *     $user->accountBalances(); // ["9f1c…" => "4000.00", "9f1d…" => "1000.00"]
     *
     * @return array<string, numeric-string>
     */
    public function accountBalances(): array
    {
        $movements = $this->transactions()
            ->selectRaw('account_id, sum(case when type = ? then amount else -amount end) as total', [TransactionType::Income->value])
            ->groupBy('account_id')
            ->toBase();

        return $this->accounts()
            ->leftJoinSub($movements, 'movements', 'movements.account_id', '=', 'accounts.id')
            ->selectRaw('accounts.id as id, accounts.opening_balance + coalesce(movements.total, 0) as total')
            ->toBase()
            ->pluck('total', 'id')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();
    }

    /**
     * Get the income, expense and net of the user's transactions between two dates, both included, per currency.
     *
     * Transfers between the user's own accounts are left out, since no money comes in or goes out,
     * and so are transactions on archived accounts. For example:
     *
     *     $user->incomeAndExpenses(Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'));
     *     // ["BDT" => ["income" => "5000.00", "expense" => "2000.00", "net" => "3000.00"]]
     *
     * @return array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>
     */
    public function incomeAndExpenses(CarbonInterface $from, CarbonInterface $to): array
    {
        $rows = $this->transactionsBetween($from, $to)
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
     *     $user->topExpenseCategories(Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31'), 2);
     *     // ["BDT" => [
     *     //     ["id" => "…", "name" => "Living", "color" => "blue", "icon" => "home", "logo" => null, "total" => "1200.00"],
     *     //     ["id" => "…", "name" => "Transport", "color" => null, "icon" => null, "logo" => "https://…", "total" => "500.00"],
     *     // ]]
     *
     * @return array<string, list<array{id: string|null, name: string|null, color: string|null, icon: string|null, logo: string|null, total: numeric-string}>>
     */
    public function topExpenseCategories(CarbonInterface $from, CarbonInterface $to, int $limit): array
    {
        $rows = $this->transactionsBetween($from, $to)
            ->where('transactions.type', TransactionType::Expense)
            ->withCategoryLines()
            ->selectRaw('accounts.currency as currency, '.Transaction::LINE_CATEGORY.' as category_id, sum('.Transaction::LINE_AMOUNT.') as total')
            ->groupByRaw('accounts.currency, '.Transaction::LINE_CATEGORY)
            ->toBase()
            ->get();

        $categories = $this->categories()->with('logo')->get(['id', 'category_id', 'name', 'color', 'icon'])->keyBy('id');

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
     * Get the user's transactions between two dates, both included, joined to their accounts.
     *
     * Transfers between the user's own accounts are left out, since no money comes in or goes out,
     * and so are transactions on archived accounts.
     *
     * @return HasMany<Transaction, $this>
     */
    private function transactionsBetween(CarbonInterface $from, CarbonInterface $to): HasMany
    {
        return $this->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->whereNull('transactions.transaction_id')
            ->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc())
            ->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc());
    }

    /**
     * Determine if the user wants a notification over a channel, "push" or "email": what they chose
     * in their settings, or else the default from NotificationController::TYPES.
     *
     * @param  'push'|'email'  $channel
     */
    public function wantsNotification(string $type, string $channel): bool
    {
        return $this->notification_preferences[$type][$channel] ?? NotificationController::TYPES[$type][$channel] ?? false;
    }

    /**
     * Log the user out everywhere except the given session, such as after their password changes.
     *
     * Their other database sessions are deleted and their remember-me token is replaced, so no
     * other browser stays logged in. Push is turned off on their other devices too, since a device
     * that is logged out should not show their money. Pass null to log them out of every session.
     */
    public function logoutOtherSessions(?string $currentSessionId, ?int $currentPushSubscriptionId = null): void
    {
        if (config('session.driver') === 'database') {
            DB::connection(config('session.connection'))
                ->table(config('session.table', 'sessions'))
                ->where('user_id', $this->id)
                ->when($currentSessionId, fn ($query, string $id) => $query->where('id', '!=', $id))
                ->delete();
        }

        $this->pushSubscriptions()
            ->when($currentPushSubscriptionId, fn ($query, int $id) => $query->whereKeyNot($id))
            ->delete();

        $this->setRememberToken(Str::random(60));
        $this->save();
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
