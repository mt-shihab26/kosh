<?php

namespace App\Console\Commands\Prune;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

#[Signature('users:prune')]
#[Description('Delete for good the users deleted more than 90 days ago, with all their data and files')]
class PruneUsers extends Command
{
    /**
     * How many days a deleted user is kept before being deleted for good.
     */
    private const int RETENTION_DAYS = 90;

    /**
     * Execute the console command.
     *
     * Each user is deleted on its own, so their stored files go too and the database deletes
     * their rows.
     */
    public function handle(): int
    {
        $count = 0;

        User::onlyTrashed()
            ->where('deleted_at', '<', Carbon::now()->subDays(self::RETENTION_DAYS))
            ->each(function (User $user) use (&$count): void {
                $user->forceDelete();
                $count++;
            });

        $this->components->info("Removed {$count} deleted users.");

        return self::SUCCESS;
    }
}
