<?php

namespace App\Console\Commands\Reports;

use App\Models\User;
use App\Notifications\Reports\MonthlySummaryNotification;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Throwable;

#[Signature('summaries:send')]
#[Description('Send the summary of last month to the users who want it, once it is the 1st for them')]
class SendMonthlySummaries extends Command
{
    /**
     * How many of the biggest spending categories the summary lists.
     */
    private const int TOP_CATEGORIES = 5;

    /**
     * Execute the console command.
     *
     * The summary is off by default, so only users who turned it on are looked at. One that fails is
     * reported and doesn't stop the rest.
     */
    public function handle(): int
    {
        $sent = 0;
        $failed = 0;

        User::query()
            ->where(fn (Builder $query) => $query
                ->where('notification_preferences->monthly_summary->push', true)
                ->orWhere('notification_preferences->monthly_summary->email', true))
            ->lazyById()
            ->each(function (User $user) use (&$sent, &$failed): void {
                try {
                    $sent += (int) $this->sendTo($user);
                } catch (Throwable $exception) {
                    report($exception);
                    $failed++;
                }
            });

        $this->components->info("Sent {$sent} monthly summaries.");

        if ($failed > 0) {
            $this->components->error("{$failed} monthly summaries could not be sent.");

            return self::FAILURE;
        }

        return self::SUCCESS;
    }

    /**
     * Send the user the summary of last month if today is the 1st in their timezone and they don't
     * have it yet. A month with no income or spending has no summary.
     */
    private function sendTo(User $user): bool
    {
        $today = Carbon::today($user->timezone);
        $from = $today->copy()->subMonthNoOverflow()->startOfMonth();
        $to = $from->copy()->endOfMonth()->startOfDay();

        if ($today->day !== 1 || $user->summarized_month?->toDateString() === $from->toDateString()) {
            return false;
        }

        $totals = $user->incomeAndExpenses($from, $to);
        $user->forceFill(['summarized_month' => $from->toDateString()])->save();

        if ($totals === []) {
            return false;
        }

        $topCategories = array_map(
            fn (array $categories): array => array_map(fn (array $category): array => ['name' => $category['name'], 'total' => $category['total']], $categories),
            $user->topExpenseCategories($from, $to, self::TOP_CATEGORIES),
        );

        $user->notify(new MonthlySummaryNotification($from->toDateString(), $totals, $topCategories));

        return true;
    }
}
