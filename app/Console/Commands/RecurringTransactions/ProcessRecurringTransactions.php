<?php

namespace App\Console\Commands\RecurringTransactions;

use App\Models\RecurringTransaction;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Throwable;

#[Signature('recurring-transactions:process')]
#[Description('Create the transactions of due recurring transactions, or mark them as due')]
class ProcessRecurringTransactions extends Command
{
    /**
     * Execute the console command.
     *
     * Only recurring transactions whose next date is at most tomorrow are looked at, since
     * tomorrow in UTC is already today in timezones ahead of it. The ones of deleted users are left
     * alone. One that fails is reported and doesn't stop the rest.
     */
    public function handle(): int
    {
        $created = 0;
        $due = 0;
        $failed = 0;

        RecurringTransaction::query()
            ->with(['user', 'account'])
            ->whereHas('user')
            ->whereNull('archived_at')
            ->whereNull('due_at')
            ->whereDate('next_on', '<=', Carbon::tomorrow())
            ->lazyById()
            ->each(function (RecurringTransaction $recurring) use (&$created, &$due, &$failed): void {
                try {
                    $created += $recurring->process(shouldNotify: true);
                } catch (Throwable $exception) {
                    report($exception);
                    $failed++;

                    return;
                }

                if ($recurring->due_at !== null) {
                    $due++;
                }
            });

        $this->components->info("Created {$created} transactions and marked {$due} recurring transactions as due.");

        if ($failed > 0) {
            $this->components->error("{$failed} recurring transactions could not be processed.");

            return self::FAILURE;
        }

        return self::SUCCESS;
    }
}
