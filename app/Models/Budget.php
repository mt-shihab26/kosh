<?php

namespace App\Models;

use App\Enums\BudgetPeriod;
use App\Enums\Currency;
use App\Enums\TransactionType;
use App\Notifications\Budgets\BudgetExceededNotification;
use App\Support\Decimal;
use Carbon\CarbonInterface;
use Database\Factories\BudgetFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $user_id
 * @property string $category_id
 * @property numeric-string $amount
 * @property BudgetPeriod $period
 * @property Currency $currency
 * @property Carbon $starts_on
 * @property Carbon|null $archived_at
 * @property int|null $alerted_percent
 * @property Carbon|null $alerted_from
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read User $user
 * @property-read Category $category
 */
#[Fillable(['category_id', 'amount', 'period', 'currency', 'starts_on', 'archived_at'])]
class Budget extends Model
{
    /** @use HasFactory<BudgetFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'period' => BudgetPeriod::class,
            'currency' => Currency::class,
            'starts_on' => 'date:Y-m-d',
            'archived_at' => 'datetime',
            'alerted_from' => 'date:Y-m-d',
        ];
    }

    /**
     * Get the user that owns the budget.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the category the budget limits spending in, along with its subcategories.
     *
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Add up the expenses in the budget's category and its subcategories between two dates, both included.
     *
     * Only accounts in the budget's currency count. Transfers between the user's own accounts are
     * left out, and so are transactions on archived accounts. Days are the dates' own timezone. For example:
     *
     *     $budget->spent(Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31')); // "7200.00"
     *
     * @return numeric-string
     */
    public function spent(CarbonInterface $from, CarbonInterface $to): string
    {
        $total = Transaction::query()
            ->where('transactions.user_id', $this->user_id)
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->where('accounts.currency', $this->currency)
            ->whereNull('transactions.transaction_id')
            ->where('transactions.type', TransactionType::Expense)
            ->withCategoryLines()
            ->lineInCategories([$this->category_id, ...$this->category->descendantIds()])
            ->where('transactions.occurred_at', '>=', $from->copy()->startOfDay()->utc())
            ->where('transactions.occurred_at', '<', $to->copy()->addDay()->startOfDay()->utc())
            ->sum(DB::raw(Transaction::LINE_AMOUNT));

        return Decimal::from($total);
    }

    /**
     * Get the period today falls in, with how much of the budget is spent and how much is left.
     *
     * The remaining amount goes below zero once the budget is overspent. Nothing carries over
     * from the period before. For example, with a monthly budget of 10,000.00:
     *
     *     $budget->progress(Carbon::parse('2026-12-15'));
     *     // ["from" => "2026-12-01", "to" => "2026-12-31", "spent" => "7200.00", "remaining" => "2800.00", "percent" => 72]
     *
     * @return array{from: string, to: string, spent: numeric-string, remaining: numeric-string, percent: int}
     */
    public function progress(Carbon $today): array
    {
        $from = $this->period->startOf($today);
        $to = $this->period->endOf($today);
        $spent = $this->spent($from, $to);

        return [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'spent' => $spent,
            'remaining' => bcsub($this->amount, $spent, 2),
            'percent' => bccomp($this->amount, '0', 2) === 1 ? (int) floor((float) bcdiv(bcmul($spent, '100', 2), $this->amount, 2)) : 0,
        ];
    }

    /**
     * Tell the user about each of their active budgets that has just crossed 80% or 100% of its amount.
     *
     * Each alert goes out once per period: the budget remembers the highest alert it sent and the start
     * of that period, and a new period starts over. Call it after transactions are created or changed.
     */
    public static function notifyIfCrossed(User $user, Carbon $today): void
    {
        $user->budgets()
            ->with('category')
            ->whereNull('archived_at')
            ->get()
            ->each(function (Budget $budget) use ($today, $user): void {
                $progress = $budget->progress($today);
                $threshold = $progress['percent'] >= 100 ? 100 : ($progress['percent'] >= 80 ? 80 : null);
                $alerted = $budget->alerted_from?->toDateString() === $progress['from'] ? $budget->alerted_percent : null;

                if ($threshold === null || $threshold <= ($alerted ?? 0)) {
                    return;
                }

                $budget->forceFill(['alerted_percent' => $threshold, 'alerted_from' => $progress['from']])->save();
                $user->notify(new BudgetExceededNotification($budget, $progress));
            });
    }
}
