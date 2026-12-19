<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Carbon;

#[Signature('notifications:prune {--days=90 : Delete read notifications older than this many days}')]
#[Description('Delete notifications that were read more than 90 days ago')]
class PruneNotifications extends Command
{
    /**
     * Execute the console command.
     *
     * Unread notifications are kept however old they are, so nothing disappears before it's seen.
     */
    public function handle(): int
    {
        $count = DatabaseNotification::query()
            ->whereNotNull('read_at')
            ->where('read_at', '<', Carbon::now()->subDays((int) $this->option('days')))
            ->delete();

        $this->components->info("Removed {$count} read notifications.");

        return self::SUCCESS;
    }
}
