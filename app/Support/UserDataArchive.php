<?php

namespace App\Support;

use App\Models\File;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;
use ZipArchive;

/**
 * A ZIP file with a complete copy of a user's data: one CSV file per kind of record, and every file
 * they uploaded. Records in the trash are included, with the time they were deleted.
 */
class UserDataArchive
{
    /**
     * Create a new class instance.
     */
    public function __construct(private readonly User $user) {}

    /**
     * Write the ZIP file to a temporary path, which the caller deletes when done with it.
     */
    public function create(): string
    {
        $path = $this->temporaryPath();
        $csvPaths = [];

        try {
            $zip = new ZipArchive;

            if ($zip->open($path, ZipArchive::OVERWRITE) !== true) {
                throw new RuntimeException('The data archive could not be created.');
            }

            foreach ($this->records() as $name => $records) {
                $csvPaths[] = $csvPath = $this->temporaryPath();
                $this->writeCsv($csvPath, $records);
                $this->add($zip, $csvPath, "{$name}.csv");
            }

            $this->addUploads($zip);

            if (! $zip->close()) {
                throw new RuntimeException('The data archive could not be saved.');
            }
        } catch (Throwable $exception) {
            @unlink($path);

            throw $exception;
        } finally {
            array_map(unlink(...), $csvPaths);
        }

        return $path;
    }

    /**
     * Get the query or rows behind each CSV file, keyed by the file's name.
     *
     * Columns are listed one by one, so a secret such as a password hash is never included by accident.
     *
     * @return array<string, Builder|list<array<string, string>>>
     */
    private function records(): array
    {
        $dates = ['created_at', 'updated_at', 'deleted_at'];

        return [
            'profile' => DB::table('users')->where('id', $this->user->id)
                ->select(['id', 'name', 'email', 'email_verified_at', 'currency', 'timezone', 'hide_amounts', 'auto_exchange_rates', 'notification_preferences', 'two_factor_confirmed_at', 'created_at', 'updated_at']),
            'accounts' => $this->owned('accounts')
                ->select(['id', 'name', 'type', 'currency', 'opening_balance', 'description', 'color', 'icon', 'archived_at', ...$dates]),
            'categories' => $this->owned('categories')
                ->select(['id', 'category_id as parent_category_id', 'name', 'description', 'color', 'icon', 'archived_at', ...$dates]),
            'tags' => $this->owned('tags')
                ->select(['id', 'name', 'description', 'color', ...$dates]),
            'transactions' => $this->withNames($this->owned('transactions'), 'transactions')
                ->addSelect($this->columns('transactions', ['transaction_id as transfer_transaction_id', 'recurring_transaction_id', 'type', 'amount', 'exchange_rate', 'occurred_at', 'description', ...$dates])),
            'transaction-splits' => DB::table('transaction_splits')
                ->join('transactions', 'transactions.id', '=', 'transaction_splits.transaction_id')
                ->leftJoin('categories', 'categories.id', '=', 'transaction_splits.category_id')
                ->where('transactions.user_id', $this->user->id)
                ->orderBy('transaction_splits.created_at')
                ->select(['transaction_splits.id', 'transaction_splits.transaction_id', 'transaction_splits.category_id', 'categories.name as category', 'transaction_splits.amount']),
            'transaction-tags' => DB::table('tag_transaction')
                ->join('transactions', 'transactions.id', '=', 'tag_transaction.transaction_id')
                ->join('tags', 'tags.id', '=', 'tag_transaction.tag_id')
                ->where('transactions.user_id', $this->user->id)
                ->orderBy('tag_transaction.transaction_id')
                ->select(['tag_transaction.transaction_id', 'tag_transaction.tag_id', 'tags.name as tag']),
            'budgets' => $this->owned('budgets')
                ->leftJoin('categories', 'categories.id', '=', 'budgets.category_id')
                ->select($this->columns('budgets', ['id', 'category_id']))
                ->addSelect('categories.name as category')
                ->addSelect($this->columns('budgets', ['amount', 'currency', 'period', 'starts_on', 'archived_at', ...$dates])),
            'recurring-transactions' => $this->withNames($this->owned('recurring_transactions'), 'recurring_transactions')
                ->addSelect($this->columns('recurring_transactions', ['type', 'amount', 'description', 'frequency', 'interval', 'starts_on', 'next_on', 'ends_on', 'timezone', 'auto_create', 'due_at', 'archived_at', ...$dates])),
            'exchange-rates' => $this->exchangeRates(),
            'files' => $this->owned('files')
                ->select(['id', 'name', 'collection'])
                ->selectRaw("replace(fileable_type, ?, '') as attached_to", ['App\\Models\\'])
                ->addSelect(['fileable_id as attached_to_id', 'mime_type', 'size', ...$dates]),
            'notifications' => DB::table('notifications')
                ->where('notifiable_type', $this->user->getMorphClass())
                ->where('notifiable_id', $this->user->id)
                ->orderBy('created_at')
                ->select(['id', 'data', 'read_at', 'created_at']),
            'push-devices' => DB::table('push_subscriptions')
                ->where('subscribable_type', $this->user->getMorphClass())
                ->where('subscribable_id', $this->user->id)
                ->orderBy('created_at')
                ->select(['endpoint', 'created_at']),
            'passkeys' => DB::table('passkeys')->where('user_id', $this->user->id)
                ->orderBy('created_at')
                ->select(['name', 'last_used_at', 'created_at']),
            'sessions' => DB::connection(config('session.connection'))
                ->table(config('session.table', 'sessions'))
                ->where('user_id', $this->user->id)
                ->select(['ip_address', 'user_agent', 'last_activity']),
        ];
    }

    /**
     * Get the exchange rates the user entered, one row for each.
     *
     * @return list<array{currency: string, rate_per_usd: string}>
     */
    private function exchangeRates(): array
    {
        $rows = [];

        foreach ($this->user->exchange_rates ?? [] as $currency => $rate) {
            $rows[] = ['currency' => $currency, 'rate_per_usd' => $rate];
        }

        return $rows;
    }

    /**
     * Start a query for the user's rows of a table, oldest first.
     */
    private function owned(string $table): Builder
    {
        return DB::table($table)->where("{$table}.user_id", $this->user->id)->orderBy("{$table}.created_at");
    }

    /**
     * Select the row's id, and its account and category with their names.
     */
    private function withNames(Builder $query, string $table): Builder
    {
        return $query
            ->leftJoin('accounts', 'accounts.id', '=', "{$table}.account_id")
            ->leftJoin('categories', 'categories.id', '=', "{$table}.category_id")
            ->select(["{$table}.id", "{$table}.account_id", 'accounts.name as account', 'accounts.currency', "{$table}.category_id", 'categories.name as category']);
    }

    /**
     * Prefix column names with their table's name.
     *
     * @param  list<string>  $columns
     * @return list<string>
     */
    private function columns(string $table, array $columns): array
    {
        return array_map(fn (string $column): string => "{$table}.{$column}", $columns);
    }

    /**
     * Write rows to a CSV file, reading the ones of a query one at a time. No rows gives an empty file.
     *
     * @param  Builder|list<array<string, string>>  $records
     */
    private function writeCsv(string $path, Builder|array $records): void
    {
        $output = fopen($path, 'w');

        if ($output === false) {
            throw new RuntimeException('The data archive could not be written.');
        }

        $hasHeader = false;

        foreach ($records instanceof Builder ? $records->cursor() : $records as $row) {
            $values = (array) $row;

            if (! $hasHeader) {
                fputcsv($output, array_keys($values), escape: '');
                $hasHeader = true;
            }

            fputcsv($output, array_map($this->cell(...), $values), escape: '');
        }

        fclose($output);
    }

    /**
     * Make a value safe to open in a spreadsheet: text that would run as a formula gets a leading quote.
     */
    private function cell(mixed $value): mixed
    {
        return is_string($value) && ! is_numeric($value) && preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'{$value}" : $value;
    }

    /**
     * Add the user's uploads under "files/", each named after the original with its id, which is also
     * in files.csv. They are not compressed, since images and PDFs already are.
     */
    private function addUploads(ZipArchive $zip): void
    {
        File::withTrashed()->where('user_id', $this->user->id)->lazyById()->each(function (File $file) use ($zip): void {
            $disk = Storage::disk($file->disk);

            if (! $disk->exists($file->path)) {
                return;
            }

            $name = Str::limit(Str::slug(pathinfo($file->name, PATHINFO_FILENAME)), 80, '');
            $entry = 'files/'.ltrim("{$name}-{$file->id}.{$file->extension}", '-');

            $this->add($zip, $disk->path($file->path), $entry);
            $zip->setCompressionName($entry, ZipArchive::CM_STORE);
        });
    }

    /**
     * Add a file to the archive, failing instead of leaving it out.
     */
    private function add(ZipArchive $zip, string $path, string $entry): void
    {
        if (! $zip->addFile($path, $entry)) {
            throw new RuntimeException("{$entry} could not be added to the data archive.");
        }
    }

    /**
     * Create an empty temporary file that only the server's own user can read.
     */
    private function temporaryPath(): string
    {
        $path = tempnam(sys_get_temp_dir(), 'kosh-data-');

        if ($path === false) {
            throw new RuntimeException('A temporary file could not be created.');
        }

        return $path;
    }
}
