<?php

namespace App\Models;

use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Notifications\RecurringTransactions\RecurringTransactionCreatedNotification;
use App\Notifications\RecurringTransactions\RecurringTransactionDueNotification;
use App\Notifications\RecurringTransactions\RecurringTransactionReminderNotification;
use App\Notifications\RecurringTransactions\RecurringTransactionWaitingNotification;
use Carbon\CarbonImmutable;
use Database\Factories\RecurringTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $user_id
 * @property string $account_id
 * @property string|null $category_id
 * @property TransactionType $type
 * @property string $amount
 * @property string|null $description
 * @property RecurringTransactionFrequency $frequency
 * @property int $interval
 * @property CarbonImmutable $starts_on
 * @property CarbonImmutable $next_on
 * @property CarbonImmutable|null $ends_on
 * @property string $timezone
 * @property bool $auto_create
 * @property CarbonImmutable|null $due_at
 * @property CarbonImmutable|null $reminded_for The next_on the user was reminded of the day before
 * @property CarbonImmutable|null $followed_up_for The next_on the user was told is still waiting
 * @property CarbonImmutable|null $archived_at
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property CarbonImmutable|null $deleted_at
 * @property-read User $user
 * @property-read Account $account
 * @property-read Category|null $category
 * @property-read Collection<int, Transaction> $transactions
 */
#[Fillable(['account_id', 'category_id', 'type', 'amount', 'description', 'frequency', 'interval', 'starts_on', 'next_on', 'ends_on', 'timezone', 'auto_create', 'archived_at'])]
class RecurringTransaction extends Model
{
    /** @use HasFactory<RecurringTransactionFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * How many days a due occurrence waits before the user is told about it again.
     */
    private const int FOLLOW_UP_DAYS = 3;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => TransactionType::class,
            'amount' => 'decimal:2',
            'frequency' => RecurringTransactionFrequency::class,
            'interval' => 'integer',
            'starts_on' => 'date:Y-m-d',
            'next_on' => 'date:Y-m-d',
            'ends_on' => 'date:Y-m-d',
            'auto_create' => 'boolean',
            'due_at' => 'datetime',
            'reminded_for' => 'date:Y-m-d',
            'followed_up_for' => 'date:Y-m-d',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the recurring transaction.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the account each transaction moves money in or out of.
     *
     * @return BelongsTo<Account, $this>
     */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    /**
     * Get the category each transaction is filed under.
     *
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the transactions created from the recurring transaction.
     *
     * @return HasMany<Transaction, $this>
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the title the recurring transaction goes by: its description, or else its category name or type.
     */
    public function title(): string
    {
        return $this->description ?? $this->category->name ?? $this->type->label();
    }

    /**
     * Determine if the next occurrence has come, in the timezone the recurring transaction was saved in.
     *
     * Archived ones, ones past their end date and ones whose account is archived are never due.
     */
    public function isDue(): bool
    {
        return $this->archived_at === null
            && $this->account->archived_at === null
            && ! $this->hasEnded()
            && $this->next_on->toDateString() <= Carbon::today($this->timezone)->toDateString();
    }

    /**
     * Determine if the next occurrence falls after the end date, so no more transactions come from it.
     */
    public function hasEnded(): bool
    {
        return $this->ends_on !== null && $this->next_on->toDateString() > $this->ends_on->toDateString();
    }

    /**
     * Create the transactions of every occurrence that has come, or mark the next one as due.
     *
     * With auto_create, a transaction is created for each occurrence up to today, so days the
     * scheduler missed are caught up. Without it, the next occurrence is marked as due, and the
     * user is told once when shouldNotify is set, as the scheduled command does, until they confirm
     * or skip it. They are also told once, however many transactions were created. Returns how many
     * transactions were created.
     */
    public function process(bool $shouldNotify = false): int
    {
        $created = 0;
        $firstOn = $this->next_on->toDateString();
        $lastOn = $firstOn;

        while ($this->isDue()) {
            if (! $this->auto_create) {
                if ($this->due_at === null) {
                    $this->due_at = Date::now();
                    $this->save();

                    if ($shouldNotify) {
                        $this->user->notify(new RecurringTransactionDueNotification($this));
                    }
                }

                break;
            }

            $lastOn = $this->next_on->toDateString();
            $this->createTransactionAndAdvance();
            $created++;
        }

        if ($created > 0) {
            if ($shouldNotify) {
                $this->user->notify(new RecurringTransactionCreatedNotification($this, $created, $firstOn, $lastOn));
            }

            Budget::notifyIfCrossed($this->user, Carbon::today($this->timezone));
        }

        return $created;
    }

    /**
     * Determine if the next occurrence comes tomorrow, in the recurring transaction's timezone.
     */
    public function isDueTomorrow(): bool
    {
        return $this->archived_at === null
            && $this->account->archived_at === null
            && ! $this->hasEnded()
            && $this->next_on->toDateString() === Carbon::tomorrow($this->timezone)->toDateString();
    }

    /**
     * Tell the user, once, that the next occurrence comes tomorrow. Returns whether they were told.
     *
     * One that repeats every day is left out, since it would be a reminder every day.
     */
    public function remindOfTomorrow(): bool
    {
        $isEveryDay = $this->frequency === RecurringTransactionFrequency::Daily && $this->interval === 1;

        if ($isEveryDay || ! $this->isDueTomorrow() || $this->reminded_for?->toDateString() === $this->next_on->toDateString()) {
            return false;
        }

        $this->reminded_for = $this->next_on;
        $this->save();
        $this->user->notify(new RecurringTransactionReminderNotification($this));

        return true;
    }

    /**
     * Tell the user, once, that the due occurrence has waited a few days for them to confirm or skip
     * it. Returns whether they were told.
     */
    public function followUp(): bool
    {
        $isWaiting = $this->isDue() && $this->due_at !== null && $this->due_at->lessThanOrEqualTo(Date::now()->subDays(self::FOLLOW_UP_DAYS));

        if (! $isWaiting || $this->followed_up_for?->toDateString() === $this->next_on->toDateString()) {
            return false;
        }

        $this->followed_up_for = $this->next_on;
        $this->save();
        $this->user->notify(new RecurringTransactionWaitingNotification($this));

        return true;
    }

    /**
     * Create the transaction of the due occurrence, move on to the next one, and process that.
     *
     * Returns null, and does nothing, when the occurrence was already confirmed or skipped, such as
     * by a second click on Confirm.
     */
    public function confirm(): ?Transaction
    {
        $transaction = DB::transaction(fn (): ?Transaction => $this->claimDueOccurrence() ? $this->createTransactionAndAdvance() : null);

        if ($transaction !== null) {
            $this->process();
            Budget::notifyIfCrossed($this->user, Carbon::today($this->timezone));
        }

        return $transaction;
    }

    /**
     * Move past the due occurrence without creating its transaction, and process the next one.
     *
     * Returns false, and does nothing, when the occurrence was already confirmed or skipped.
     */
    public function skip(): bool
    {
        $isSkipped = DB::transaction(function (): bool {
            if (! $this->claimDueOccurrence()) {
                return false;
            }

            $this->advance();

            return true;
        });

        if ($isSkipped) {
            $this->process();
        }

        return $isSkipped;
    }

    /**
     * Move on to the first occurrence from today on, without creating the transactions of the ones
     * before it, such as when the account comes back from the archive.
     *
     * An occurrence that falls on today stays. Stops once the end date is passed.
     */
    public function skipMissed(): void
    {
        $today = Carbon::today($this->timezone)->toDateString();

        while (! $this->hasEnded() && $this->next_on->toDateString() < $today) {
            $this->next_on = $this->occurrenceAfterNext();
            $this->due_at = null;
        }

        $this->save();
    }

    /**
     * Mark the due occurrence as handled in the database, if it is still the one this model has.
     *
     * The update only changes a row that is still due on the same date, so when two requests
     * confirm the same occurrence at once, only one of them gets it.
     */
    private function claimDueOccurrence(): bool
    {
        $claimed = static::query()
            ->whereKey($this->id)
            ->whereNotNull('due_at')
            ->whereDate('next_on', $this->next_on->toDateString())
            ->update(['due_at' => null]);

        return $claimed === 1;
    }

    /**
     * Get the occurrence after the next one.
     *
     * Months and years count from starts_on, so a schedule that starts on the 31st falls on the last
     * day of shorter months and goes back to the 31st after them. For example, starting on Jan 31:
     *
     *     Jan 31 → Feb 28 → Mar 31 → Apr 30
     */
    public function occurrenceAfterNext(): CarbonImmutable
    {
        $start = $this->starts_on->copy();
        $next = $this->next_on->copy();

        return match ($this->frequency) {
            RecurringTransactionFrequency::Daily => $next->addDays($this->interval),
            RecurringTransactionFrequency::Weekly => $next->addWeeks($this->interval),
            RecurringTransactionFrequency::Monthly => $start->addMonthsNoOverflow(($next->year - $start->year) * 12 + $next->month - $start->month + $this->interval),
            RecurringTransactionFrequency::Yearly => $start->addYearsNoOverflow($next->year - $start->year + $this->interval),
        };
    }

    /**
     * Create the transaction of the next occurrence and move on to the one after it, together.
     *
     * The transaction happens at midday on the occurrence's date, in the recurring transaction's
     * timezone, so it shows on that date wherever the user is.
     */
    private function createTransactionAndAdvance(): Transaction
    {
        return DB::transaction(function (): Transaction {
            $transaction = $this->user->transactions()->create([
                'recurring_transaction_id' => $this->id,
                'account_id' => $this->account_id,
                'category_id' => $this->category_id,
                'type' => $this->type,
                'amount' => $this->amount,
                'occurred_at' => Carbon::parse($this->next_on->toDateString().' 12:00', $this->timezone)->utc(),
                'description' => $this->description,
            ]);

            $this->advance();

            return $transaction;
        });
    }

    /**
     * Move on to the occurrence after the next one, clearing the due mark.
     */
    private function advance(): void
    {
        $this->next_on = $this->occurrenceAfterNext();
        $this->due_at = null;
        $this->save();
    }
}
