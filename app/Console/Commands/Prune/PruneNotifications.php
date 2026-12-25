<?php

namespace App\Console\Commands\Prune;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Carbon;

#[Signature('notifications:prune')]
#[Description('Delete notifications that were read more than 90 days ago')]
class PruneNotifications extends Command
{
    /**
     * How many days a read notification is kept before being deleted.
     */
    private const int RETENTION_DAYS = 90;

    /**
     * Execute the console command.
     *
     * Unread notifications are kept however old they are, so nothing disappears before it's seen.
     */
    public function handle(): int
    {
        $count = DatabaseNotification::query()
            ->whereNotNull('read_at')
            ->where('read_at', '<', Carbon::now()->subDays(self::RETENTION_DAYS))
            ->delete();

        $this->components->info("Removed {$count} read notifications.");

        return self::SUCCESS;
    }
}
