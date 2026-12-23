<?php

namespace Database\Seeders;

use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\Transaction;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;

class RecurringTransactionSeeder extends Seeder
{
    use WithoutModelEvents;

    private const string TIMEZONE = 'Asia/Dhaka';

    /**
     * The electricity bill of each month from January, highest in the hot months.
     */
    private const array ELECTRICITY_BILLS = [1450, 1380, 2150, 3120, 3640, 3850, 3710, 3590, 3280, 2660, 1820, 1490];

    /**
     * Run the database seeds.
     *
     * Everything starts in January, and process() creates the transactions of the occurrences since then,
     * the same way the app does.
     */
    public function run(): void
    {
        $today = CarbonImmutable::today(self::TIMEZONE);
        $year = $today->year;

        User::all()->each(function (User $user) use ($today, $year): void {
            $accounts = $user->accounts()->whereNull('archived_at')->get()->keyBy('name');
            $categories = $user->categories()->whereNull('archived_at')->get()->keyBy('name');

            if (! $accounts->has(['BRAC Bank Savings', 'bKash', 'City Bank Credit Card', 'Payoneer']) || ! $categories->has('Basic Pay')) {
                return;
            }

            $monthly = fn (string $account, string $category, string $description, string $amount, int $day, array $attributes = []): RecurringTransaction => $this->createWithHistory(
                $accounts, $categories, $account, $category, [
                    'description' => $description,
                    'amount' => $amount,
                    'starts_on' => sprintf('%d-01-%02d', $year, $day),
                    ...$attributes,
                ],
            );

            $this->createSalary($monthly, $today);

            $monthly('bKash', 'Family Support', 'Sent to Abbu and Ammu', '15000.00', 3);
            $monthly('BRAC Bank Savings', 'Rent', 'House rent', '28000.00', 5);
            $monthly('BRAC Bank Savings', 'Maintenance', 'Flat service charge', '3500.00', 5);
            $monthly('bKash', 'Broadband', 'Internet bill', '1200.00', 7);
            $monthly('bKash', 'Gas', 'Titas gas bill', '1080.00', 8);
            $monthly('BRAC Bank Savings', 'DPS', 'DPS instalment', '10000.00', 10);
            $monthly('Payoneer', 'Subscriptions', 'Claude Pro', '20.00', 12);
            $monthly('Payoneer', 'Subscriptions', 'GitHub Copilot', '10.00', 12);
            $monthly('City Bank Credit Card', 'Subscriptions', 'Netflix', '990.00', 15);
            $monthly('Payoneer', 'Subscriptions', 'Domain renewal', '12.99', 1, [
                'frequency' => RecurringTransactionFrequency::Yearly,
                'starts_on' => "{$year}-04-18",
            ]);

            $electricity = $monthly('bKash', 'Electricity', 'DESCO electricity bill', '1500.00', min(28, $today->subDays(3)->day));
            $gym = $monthly('bKash', 'Personal Care', 'Gym membership', '2000.00', min(28, $today->subDay()->day));

            $electricity->transactions()->get()->each(fn (Transaction $transaction): bool => $transaction->update([
                'amount' => (string) self::ELECTRICITY_BILLS[$transaction->occurred_at->month - 1],
            ]));

            $this->leaveLatestDue($electricity);
            $this->leaveLatestDue($gym);
        });
    }

    /**
     * Create the salary, and from July the raised one that replaces it.
     *
     * @param  callable(string, string, string, string, int, array<string, mixed>=): RecurringTransaction  $monthly
     */
    private function createSalary(callable $monthly, CarbonImmutable $today): void
    {
        $raisedOn = $today->setDate($today->year, 7, 1);
        $isRaised = $today->gte($raisedOn);

        $salary = $monthly('BRAC Bank Savings', 'Basic Pay', 'Salary', '150000.00', 1, [
            'type' => TransactionType::Income,
            'ends_on' => $isRaised ? $raisedOn->subDay()->toDateString() : null,
        ]);

        if ($isRaised) {
            $salary->update(['archived_at' => $raisedOn->utc()]);

            $monthly('BRAC Bank Savings', 'Basic Pay', 'Salary', '165000.00', 1, [
                'type' => TransactionType::Income,
                'starts_on' => $raisedOn->toDateString(),
            ]);
        }
    }

    /**
     * Create a recurring transaction along with the transactions of every occurrence up to today.
     *
     * @param  Collection<string, Account>  $accounts
     * @param  Collection<string, Category>  $categories
     * @param  array<string, mixed>  $attributes
     */
    private function createWithHistory(Collection $accounts, Collection $categories, string $account, string $category, array $attributes): RecurringTransaction
    {
        $recurringTransaction = RecurringTransaction::factory()
            ->forAccount($accounts[$account])
            ->autoCreate()
            ->create([
                'category_id' => $categories[$category]->id,
                'timezone' => self::TIMEZONE,
                'next_on' => $attributes['starts_on'],
                ...$attributes,
            ]);

        $recurringTransaction->process();

        return $recurringTransaction;
    }

    /**
     * Take back the latest occurrence, so it waits to be confirmed or skipped.
     */
    private function leaveLatestDue(RecurringTransaction $recurringTransaction): void
    {
        $latest = $recurringTransaction->transactions()->latest('occurred_at')->first();

        $recurringTransaction->auto_create = false;

        if ($latest !== null) {
            $recurringTransaction->next_on = $latest->occurred_at->toImmutable()->setTimezone(self::TIMEZONE)->startOfDay();
            $recurringTransaction->due_at = $latest->occurred_at->toImmutable();
            $latest->forceDelete();
        }

        $recurringTransaction->save();
    }
}
