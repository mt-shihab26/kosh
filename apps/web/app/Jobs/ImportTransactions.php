<?php

namespace App\Jobs;

use App\Models\Account;
use App\Models\Budget;
use App\Models\User;
use App\Notifications\ImportFinishedNotification;
use App\Support\CsvFile;
use App\Support\TransactionImport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ImportTransactions implements ShouldQueue
{
    use Queueable;

    /**
     * Run once: a retry after a partial import would create the same transactions again.
     */
    public int $tries = 1;

    /**
     * Delete the job if the user or account was deleted before it ran.
     */
    public bool $deleteWhenMissingModels = true;

    /**
     * Create a new job instance.
     *
     * @param  string  $path  The file's path on the local disk.
     * @param  array{date: int, date_format: string, amount_style: string, amount: int|null, type: int|null, debit: int|null, credit: int|null, description: int|null, category: int|null, guess_categories: bool}  $mapping
     * @param  array<int, int>  $skip  The row numbers the user chose not to import.
     */
    public function __construct(
        public User $user,
        public Account $account,
        public string $path,
        public array $mapping,
        public string $timezone,
        public array $skip,
    ) {}

    /**
     * Create the transactions, delete the file and tell the user how it went.
     */
    public function handle(): void
    {
        $import = new TransactionImport($this->user, $this->account, $this->mapping, $this->timezone);
        $rows = $import->parse(CsvFile::read(Storage::disk('local')->path($this->path)));
        $toCreate = array_filter($rows, fn (array $row): bool => ! in_array($row['row'], $this->skip, true));

        $created = $import->create($toCreate);

        Budget::notifyIfCrossed($this->user, Carbon::today($this->timezone));

        Storage::disk('local')->delete($this->path);

        $this->user->notify(new ImportFinishedNotification($this->account, $created, count($rows) - $created));
    }

    /**
     * Delete the file and tell the user the import failed.
     */
    public function failed(?Throwable $exception): void
    {
        Storage::disk('local')->delete($this->path);

        $this->user->notify(new ImportFinishedNotification($this->account, 0, 0, failed: true));
    }
}
