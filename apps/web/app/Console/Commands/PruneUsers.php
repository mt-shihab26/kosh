<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

#[Signature('users:prune {--days=90 : Delete users deleted more than this many days ago}')]
#[Description('Delete for good the users deleted more than 90 days ago, with all their data and files')]
class PruneUsers extends Command
{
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
            ->where('deleted_at', '<', Carbon::now()->subDays((int) $this->option('days')))
            ->each(function (User $user) use (&$count): void {
                $user->forceDelete();
                $count++;
            });

        $this->components->info("Removed {$count} deleted users.");

        return self::SUCCESS;
    }
}
