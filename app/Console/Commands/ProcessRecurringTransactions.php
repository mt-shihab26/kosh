<?php

namespace App\Console\Commands;

use App\Models\RecurringTransaction;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

#[Signature('recurring-transactions:process')]
#[Description('Create the transactions of due recurring transactions, or mark them as due')]
class ProcessRecurringTransactions extends Command
{
    /**
     * Execute the console command.
     *
     * Only recurring transactions whose next date is at most tomorrow are looked at, since
     * tomorrow in UTC is already today in timezones ahead of it.
     */
    public function handle(): int
    {
        $created = 0;
        $due = 0;

        RecurringTransaction::query()
            ->with(['user', 'account'])
            ->whereNull('archived_at')
            ->whereNull('due_at')
            ->whereDate('next_on', '<=', Carbon::tomorrow())
            ->lazyById()
            ->each(function (RecurringTransaction $recurring) use (&$created, &$due): void {
                $created += $recurring->process(shouldNotify: true);

                if ($recurring->due_at !== null) {
                    $due++;
                }
            });

        $this->components->info("Created {$created} transactions and marked {$due} recurring transactions as due.");

        return self::SUCCESS;
    }
}
