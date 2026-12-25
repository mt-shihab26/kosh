<?php

namespace App\Console\Commands\RecurringTransactions;

use App\Models\RecurringTransaction;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Throwable;

#[Signature('recurring-transactions:remind')]
#[Description('Tell users about recurring transactions that are due tomorrow or still waiting for them')]
class RemindRecurringTransactions extends Command
{
    /**
     * Execute the console command.
     *
     * Only ones that are waiting, or whose next date is at most two days away, are looked at, since
     * that can be tomorrow in timezones ahead of UTC. The ones of deleted users are left alone. One
     * that fails is reported and doesn't stop the rest.
     */
    public function handle(): int
    {
        $reminded = 0;
        $failed = 0;

        RecurringTransaction::query()
            ->with(['user', 'account'])
            ->whereHas('user')
            ->whereNull('archived_at')
            ->where(fn (Builder $query) => $query
                ->whereNotNull('due_at')
                ->orWhereDate('next_on', '<=', Carbon::today()->addDays(2)))
            ->lazyById()
            ->each(function (RecurringTransaction $recurring) use (&$reminded, &$failed): void {
                try {
                    $reminded += (int) ($recurring->remindOfTomorrow() || $recurring->followUp());
                } catch (Throwable $exception) {
                    report($exception);
                    $failed++;
                }
            });

        $this->components->info("Sent reminders of {$reminded} recurring transactions.");

        if ($failed > 0) {
            $this->components->error("{$failed} reminders could not be sent.");

            return self::FAILURE;
        }

        return self::SUCCESS;
    }
}
