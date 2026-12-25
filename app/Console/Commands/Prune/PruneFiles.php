<?php

namespace App\Console\Commands\Prune;

use App\Models\File;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Signature('files:prune')]
#[Description('Remove file rows whose model is gone, and stored files that have no row')]
class PruneFiles extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $rows = $this->pruneOrphanRows();
        $stored = $this->pruneOrphanStoredFiles();
        $imports = $this->pruneStaleImports();

        $this->components->info("Removed {$rows} orphan rows, {$stored} orphan stored files and {$imports} stale import files.");

        return self::SUCCESS;
    }

    /**
     * Delete the rows, and their stored files, whose model no longer exists. A soft-deleted model
     * still exists, so the files of something in the trash stay.
     *
     * A type that is not a model class, such as a renamed model, is skipped with a warning, since
     * there is no way to tell which of its rows are orphans.
     */
    private function pruneOrphanRows(): int
    {
        $count = 0;

        foreach (File::withTrashed()->distinct()->pluck('fileable_type') as $type) {
            if (! is_subclass_of($type, Model::class)) {
                $this->components->warn("Skipped files of {$type}, which is not a model.");

                continue;
            }

            $model = new $type;
            $orphans = File::withTrashed()
                ->where('fileable_type', $type)
                ->whereNotIn('fileable_id', $model->newQueryWithoutScopes()->select($model->getKeyName()));

            $orphans->each(function (File $file) use (&$count): void {
                $file->forceDelete();
                $count++;
            });
        }

        return $count;
    }

    /**
     * Delete the stored files and thumbnails whose row no longer exists.
     *
     * Files changed in the last hour are left alone, since their row may not be saved yet.
     */
    private function pruneOrphanStoredFiles(): int
    {
        $disk = Storage::disk(File::DISK);
        $cutoff = Carbon::now()->subHour()->getTimestamp();

        $orphans = collect($disk->allFiles('files'))
            ->filter(fn (string $path): bool => $disk->lastModified($path) < $cutoff)
            ->groupBy(fn (string $path): string => Str::substr(basename($path), 0, 36))
            ->filter(fn ($paths, string $id): bool => ! Str::isUuid($id) || ! File::withTrashed()->whereKey($id)->exists())
            ->flatten();

        $disk->delete($orphans->all());

        return $orphans->count();
    }

    /**
     * Delete uploaded CSV files waiting to be imported that are more than a day old.
     *
     * The import job deletes its file when it finishes or fails, but not when it is dropped, such
     * as when the account is deleted while the import waits in the queue.
     */
    private function pruneStaleImports(): int
    {
        $disk = Storage::disk('local');
        $cutoff = Carbon::now()->subDay()->getTimestamp();

        $stale = collect($disk->files('imports'))
            ->filter(fn (string $path): bool => $disk->lastModified($path) < $cutoff);

        $disk->delete($stale->all());

        return $stale->count();
    }
}
