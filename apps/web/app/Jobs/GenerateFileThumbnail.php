<?php

namespace App\Jobs;

use App\Models\File;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class GenerateFileThumbnail implements ShouldQueue
{
    use Queueable;

    /**
     * Delete the job if its file was deleted before it ran.
     */
    public bool $deleteWhenMissingModels = true;

    /**
     * Create a new job instance.
     */
    public function __construct(public File $file) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->file->generateThumbnail();
    }
}
