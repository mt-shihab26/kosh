<?php

namespace App\Console\Commands;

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

        $this->components->info("Removed {$rows} orphan rows and {$stored} orphan stored files.");

        return self::SUCCESS;
    }

    /**
     * Delete the rows, and their stored files, whose model no longer exists.
     */
    private function pruneOrphanRows(): int
    {
        $count = 0;

        foreach (File::query()->distinct()->pluck('fileable_type') as $type) {
            $orphans = File::query()->where('fileable_type', $type);

            if (is_subclass_of($type, Model::class)) {
                $model = new $type;
                $orphans->whereNotIn('fileable_id', $model->newQuery()->select($model->getKeyName()));
            }

            $orphans->each(function (File $file) use (&$count): void {
                $file->delete();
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
            ->filter(fn ($paths, string $id): bool => ! Str::isUuid($id) || ! File::query()->whereKey($id)->exists())
            ->flatten();

        $disk->delete($orphans->all());

        return $orphans->count();
    }
}
