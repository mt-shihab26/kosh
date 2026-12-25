<?php

namespace App\Support;

use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\Transaction;
use App\Models\User;
use Carbon\CarbonInterface;
use Carbon\Exceptions\InvalidFormatException;
use DateTime;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Turns the rows of a bank's CSV file into transactions on one account, following how the
 * user matched the file's columns.
 *
 * The amount can come in one of three styles: "signed" (one column, negative for money out),
 * "type" (an amount column plus a column saying income or expense, credit or debit) or
 * "split" (a debit column and a credit column).
 *
 * @phpstan-type TMapping array{date: int, date_format: string, amount_style: string, amount: int|null, type: int|null, debit: int|null, credit: int|null, description: int|null, category: int|null, guess_categories: bool}
 * @phpstan-type TRow array{row: int, occurred_at: Carbon|null, type: TransactionType|null, amount: string|null, description: string|null, category_id: string|null, error: string|null}
 */
class TransactionImport
{
    /**
     * The most rows one file may have.
     */
    public const MAX_ROWS = 5000;

    /**
     * The date formats the user can pick, besides "auto".
     *
     * @var array<string, string>
     */
    public const DATE_FORMATS = [
        'Y-m-d' => '2026-12-31',
        'd/m/Y' => '31/12/2026',
        'm/d/Y' => '12/31/2026',
        'd-m-Y' => '31-12-2026',
        'd.m.Y' => '31.12.2026',
        'd M Y' => '31 Dec 2026',
    ];

    /**
     * The words a type column may use for money in and money out.
     */
    private const INCOME_WORDS = ['income', 'credit', 'cr', 'deposit', 'in', 'received', 'receive', '+'];

    private const EXPENSE_WORDS = ['expense', 'debit', 'dr', 'withdrawal', 'withdraw', 'out', 'paid', 'payment', 'spent', '-', '−', '–'];

    /**
     * Create a new class instance.
     *
     * @param  TMapping  $mapping
     */
    public function __construct(
        private User $user,
        private Account $account,
        private array $mapping,
        private string $timezone,
    ) {}

    /**
     * Guess which column holds what from the column names, such as "Date", "Narration" or "Withdrawal Amt.".
     *
     * @param  array<int, string>  $header
     * @return array{date: int|null, amount_style: string, amount: int|null, type: int|null, debit: int|null, credit: int|null, description: int|null, category: int|null}
     */
    public static function guessMapping(array $header): array
    {
        $find = function (string $pattern, array $skip = []) use ($header): ?int {
            foreach ($header as $index => $name) {
                if (! in_array($index, $skip, true) && preg_match($pattern, Str::lower($name))) {
                    return $index;
                }
            }

            return null;
        };

        $debit = $find('/debit|withdraw|money out|paid out|\bdr\b/');
        $credit = $find('/credit|deposit|money in|paid in|\bcr\b/');
        $amount = $find('/amount|amt|value|sum|total/', [$debit, $credit]);
        $type = $find('/^type$|transaction type|cr\/dr|dr\/cr|direction/');
        $style = $amount === null && $debit !== null && $credit !== null ? 'split' : ($type !== null ? 'type' : 'signed');

        return [
            'date' => $find('/date|time|posted|when/'),
            'amount_style' => $style,
            'amount' => $amount ?? ($style === 'split' ? null : $debit ?? $credit),
            'type' => $type,
            'debit' => $debit,
            'credit' => $credit,
            'description' => $find('/desc|narration|details|memo|particular|payee|merchant|remark|note|name/'),
            'category' => $find('/categor/'),
        ];
    }

    /**
     * Read every row of the file into a transaction to create, or the reason it can't be one.
     *
     * @return array<int, TRow>
     */
    public function parse(CsvFile $csv): array
    {
        $categories = $this->categoryLookup();

        if ($this->mapping['date_format'] === 'auto') {
            $this->mapping['date_format'] = $this->detectDateFormat($csv);
        }

        $rows = collect($csv->rows)
            ->map(fn (array $fields, int $number): array => $this->parseRow($number, $fields, $categories))
            ->values();

        if ($this->mapping['guess_categories']) {
            $rows = $this->guessCategories($rows);
        }

        return $rows->all();
    }

    /**
     * Find the rows that look like a transaction the account already has: the same type, local
     * day and amount, and a similar description.
     *
     * @param  array<int, TRow>  $rows
     * @return array<int, string> The existing transaction's description, keyed by row number.
     */
    public function duplicates(array $rows): array
    {
        $valid = collect($rows)->whereNull('error');

        if ($valid->isEmpty()) {
            return [];
        }

        $existing = $this->account->transactions()
            ->where('occurred_at', '>=', $valid->min('occurred_at')->copy()->startOfDay()->utc())
            ->where('occurred_at', '<', $valid->max('occurred_at')->copy()->addDay()->startOfDay()->utc())
            ->get(['type', 'amount', 'occurred_at', 'description'])
            ->groupBy(fn (Transaction $transaction): string => $this->duplicateKey($transaction->type, $transaction->amount, $transaction->occurred_at));

        $duplicates = [];

        foreach ($valid as $row) {
            $match = $existing->get($this->duplicateKey($row['type'], $row['amount'], $row['occurred_at']))
                ?->first(fn (Transaction $transaction): bool => $this->isSimilar($row['description'], $transaction->description));

            if ($match) {
                $duplicates[$row['row']] = $match->description ?? '';
            }
        }

        return $duplicates;
    }

    /**
     * Create the transactions of the rows that have no error, all of them or none.
     *
     * @param  array<int, TRow>  $rows
     * @return int How many were created.
     */
    public function create(array $rows): int
    {
        $valid = collect($rows)->whereNull('error');

        DB::transaction(function () use ($valid): void {
            foreach ($valid as $row) {
                $transaction = new Transaction([
                    'account_id' => $this->account->id,
                    'category_id' => $row['category_id'],
                    'type' => $row['type'],
                    'amount' => $row['amount'],
                    'occurred_at' => $row['occurred_at']->copy()->utc(),
                    'description' => $row['description'],
                ]);
                $transaction->user()->associate($this->user);
                $transaction->save();
            }
        });

        return $valid->count();
    }

    /**
     * Read one row.
     *
     * @param  array<int, string>  $fields
     * @param  array<string, string>  $categories
     * @return TRow
     */
    private function parseRow(int $number, array $fields, array $categories): array
    {
        $value = fn (?int $column): string => $column === null ? '' : ($fields[$column] ?? '');

        $row = [
            'row' => $number,
            'occurred_at' => null,
            'type' => null,
            'amount' => null,
            'description' => Str::limit($value($this->mapping['description']), 255, '') ?: null,
            'category_id' => null,
            'error' => null,
        ];

        $row['occurred_at'] = $this->parseDate($value($this->mapping['date']));

        if ($row['occurred_at'] === null) {
            return [...$row, 'error' => $value($this->mapping['date']) === '' ? __('The date is empty.') : __('":date" is not a date in the chosen format.', ['date' => $value($this->mapping['date'])])];
        }

        [$type, $amount, $error] = $this->parseMoney($value);

        if ($error !== null) {
            return [...$row, 'error' => $error];
        }

        $category = Str::lower($value($this->mapping['category']));

        return [
            ...$row,
            'type' => $type,
            'amount' => $amount,
            'category_id' => $category === '' ? null : ($categories[$category] ?? $categories[$this->normalizePath($category)] ?? null),
        ];
    }

    /**
     * Read the type and amount of a row in the mapping's amount style.
     *
     * @param  callable(int|null): string  $value
     * @return array{0: TransactionType|null, 1: numeric-string|null, 2: string|null} The type, the positive amount and the error.
     */
    private function parseMoney(callable $value): array
    {
        if ($this->mapping['amount_style'] === 'split') {
            $credit = $this->parseAmount($value($this->mapping['credit']));
            $debit = $this->parseAmount($value($this->mapping['debit']));

            if ($credit !== null && bccomp($credit, '0', 2) !== 0) {
                return $this->checkAmount(TransactionType::Income, $this->absolute($credit));
            }

            if ($debit !== null && bccomp($debit, '0', 2) !== 0) {
                return $this->checkAmount(TransactionType::Expense, $this->absolute($debit));
            }

            return $credit === null && $debit === null
                ? [null, null, __('Both the debit and the credit are empty.')]
                : [null, null, __('The amount is zero.')];
        }

        $raw = $value($this->mapping['amount']);
        $amount = $this->parseAmount($raw);

        if ($amount === null) {
            return [null, null, $raw === '' ? __('The amount is empty.') : __('":amount" is not an amount.', ['amount' => $raw])];
        }

        if ($this->mapping['amount_style'] === 'type') {
            $word = Str::lower(trim($value($this->mapping['type']), " .\t"));
            $type = match (true) {
                in_array($word, self::INCOME_WORDS, true) => TransactionType::Income,
                in_array($word, self::EXPENSE_WORDS, true) => TransactionType::Expense,
                default => null,
            };

            return $type === null
                ? [null, null, __('":type" is not a type. Use income or expense, credit or debit.', ['type' => $value($this->mapping['type'])])]
                : $this->checkAmount($type, $this->absolute($amount));
        }

        return $this->checkAmount(
            str_starts_with($amount, '-') ? TransactionType::Expense : TransactionType::Income,
            $this->absolute($amount),
        );
    }

    /**
     * Make sure an amount is above zero and fits the amount column.
     *
     * @param  numeric-string  $amount
     * @return array{0: TransactionType|null, 1: numeric-string|null, 2: string|null}
     */
    private function checkAmount(TransactionType $type, string $amount): array
    {
        if (bccomp($amount, '0', 2) !== 1) {
            return [null, null, __('The amount is zero.')];
        }

        if (bccomp($amount, '9999999999999.99', 2) === 1) {
            return [null, null, __('The amount is too large.')];
        }

        return [$type, $amount, null];
    }

    /**
     * Drop the minus sign from an amount, so "-500.00" becomes "500.00".
     *
     * @param  numeric-string  $amount
     * @return numeric-string
     */
    private function absolute(string $amount): string
    {
        return str_starts_with($amount, '-') ? bcmul($amount, '-1', 2) : $amount;
    }

    /**
     * Read an amount such as "1,234.50", "1.234,50", "-৳ 500", "(500.00)" or "500-".
     *
     * A comma or dot followed by exactly three digits and nothing else is a thousands separator,
     * unless only zeros come before it, so "0.125" is a decimal. A minus sign only counts before
     * the first digit or after the last one, so a hyphen inside the value doesn't make it negative.
     * Banks also write it as "−" or "–", or mark money out with "Dr", such as "500.00 Dr".
     *
     * Words go together with the dot right after them, so the one in "Tk. 500" is not a decimal point.
     *
     * @return numeric-string|null The amount with two decimals, negative for money out.
     */
    private function parseAmount(string $value): ?string
    {
        $value = str_replace(['−', '–'], '-', trim($value));
        $isNegative = preg_match('/^\D*-|-\D*$/u', $value) === 1
            || preg_match('/^dr\b|(?<!\pL)dr\.?$/iu', $value) === 1
            || (str_starts_with($value, '(') && str_ends_with($value, ')'));
        $number = preg_replace(['/[\pL\pM]+\.?/u', '/[^0-9.,]/'], '', $value) ?? '';

        if (preg_match('/\d/', $number) !== 1) {
            return null;
        }

        $lastDot = strrpos($number, '.');
        $lastComma = strrpos($number, ',');
        $last = max($lastDot === false ? -1 : $lastDot, $lastComma === false ? -1 : $lastComma);
        $hasDecimals = $last >= 0
            && ($lastDot !== false && $lastComma !== false
                || substr_count($number, $number[$last]) === 1 && (strlen($number) - $last - 1 !== 3 || ltrim(substr($number, 0, $last), '0') === ''));

        $whole = preg_replace('/[.,]/', '', $hasDecimals ? substr($number, 0, $last) : $number) ?: '0';
        $decimals = $hasDecimals ? substr(preg_replace('/[.,]/', '', substr($number, $last + 1)).'00', 0, 2) : '00';
        $amount = ltrim($whole, '0').'.'.$decimals;

        $amount = ($isNegative ? '-' : '').(str_starts_with($amount, '.') ? '0'.$amount : $amount);

        return is_numeric($amount) ? $amount : null;
    }

    /**
     * Read a date, with or without a time, in the user's timezone.
     */
    private function parseDate(string $value): ?Carbon
    {
        if ($value === '') {
            return null;
        }

        $format = $this->mapping['date_format'];

        if ($format === 'auto') {
            try {
                return Carbon::parse($value, $this->timezone);
            } catch (InvalidFormatException) {
                return null;
            }
        }

        return $this->parseDateInFormat($value, $format);
    }

    /**
     * Pick the date format that reads the most of the file's dates, for the "auto" choice.
     *
     * A tie goes to the format listed first, so "03/12/2026" reads as 3 December when no date in
     * the file tells day-first and month-first apart. Falls back to "auto", which lets Carbon guess
     * each date, when no format reads any of them.
     */
    private function detectDateFormat(CsvFile $csv): string
    {
        $dates = collect($csv->rows)
            ->map(fn (array $fields): string => $fields[$this->mapping['date']] ?? '')
            ->filter()
            ->take(500);

        $best = 'auto';
        $bestCount = 0;

        foreach (array_keys(self::DATE_FORMATS) as $format) {
            $count = $dates->filter(fn (string $date): bool => $this->parseDateInFormat($date, $format) !== null)->count();

            if ($count > $bestCount) {
                $best = $format;
                $bestCount = $count;
            }
        }

        return $best;
    }

    /**
     * Read a date in the given format, with or without a time.
     *
     * The year can have two digits, so "31/12/26" is in 2026, except in the year-first format, where
     * "31-12-26" would be mistaken for 2031. PHP's "Y" reads "26" as the year 26, so years before
     * 1000 are refused and tried again as "y".
     */
    private function parseDateInFormat(string $value, string $format): ?Carbon
    {
        $formats = str_starts_with($format, 'Y') ? [$format] : [$format, str_replace('Y', 'y', $format)];

        foreach ($formats as $format) {
            foreach (["{$format} H:i:s", "{$format} H:i", "{$format} g:i A", "!{$format}"] as $candidate) {
                try {
                    $date = Carbon::createFromFormat($candidate, $value, $this->timezone);
                    $errors = DateTime::getLastErrors();

                    if ($date !== null && $date->year >= 1000 && ($errors === false || $errors['warning_count'] === 0)) {
                        return $date;
                    }
                } catch (InvalidFormatException) {
                    continue;
                }
            }
        }

        return null;
    }

    /**
     * Give rows with no category the category of the user's latest transaction with the same description.
     *
     * @param  Collection<int, TRow>  $rows
     * @return Collection<int, TRow>
     */
    private function guessCategories(Collection $rows): Collection
    {
        $descriptions = $rows->whereNull('error')->whereNull('category_id')->pluck('description')->filter()->unique()->values();
        $categories = [];

        foreach ($descriptions->chunk(500) as $chunk) {
            $this->user->transactions()
                ->whereNotNull('category_id')
                ->whereIn('description', $chunk->all())
                ->orderBy('occurred_at')
                ->get(['description', 'category_id'])
                ->each(function (Transaction $transaction) use (&$categories): void {
                    $categories[Str::lower($transaction->description)] = $transaction->category_id;
                });
        }

        return $rows->map(fn (array $row): array => $row['error'] === null && $row['category_id'] === null && $row['description'] !== null
            ? [...$row, 'category_id' => $categories[Str::lower($row['description'])] ?? null]
            : $row);
    }

    /**
     * Get the user's category ids keyed by their lowercase name and full path, such as
     * "snacks & tea" and "lifestyle › eating out › snacks & tea".
     *
     * A name shared by two categories leads to the first one. A name with one of the characters
     * normalizePath() splits on, such as "food/drink", is also keyed the way it comes out of there,
     * unless another category really has that path.
     *
     * @return array<string, string>
     */
    private function categoryLookup(): array
    {
        $all = $this->user->categories()->get(['id', 'name', 'category_id'])->keyBy('id');
        $lookup = [];
        $normalized = [];

        foreach ($all as $category) {
            $names = [$category->name];
            $parentId = $category->category_id;

            while ($parentId !== null && $all->has($parentId)) {
                array_unshift($names, $all[$parentId]->name);
                $parentId = $all[$parentId]->category_id;
            }

            foreach ([implode(' › ', $names), $category->name] as $name) {
                $lookup[Str::lower($name)] ??= $category->id;
                $normalized[$this->normalizePath(Str::lower($name))] ??= $category->id;
            }
        }

        return $lookup + $normalized;
    }

    /**
     * Write a category path with "›" between the names, whether the file used ›, >, / or :.
     */
    private function normalizePath(string $path): string
    {
        return implode(' › ', array_map('trim', preg_split('/\s*[›>\/:]\s*/u', trim($path)) ?: []));
    }

    /**
     * Get the key two transactions share when they have the same type, local day and amount.
     */
    private function duplicateKey(TransactionType $type, string $amount, CarbonInterface $occurredAt): string
    {
        return $type->value.'|'.$occurredAt->copy()->setTimezone($this->timezone)->toDateString().'|'.Decimal::from($amount);
    }

    /**
     * Tell whether two descriptions are alike: either is empty, one contains the other, or
     * they are at least 60% the same once case and punctuation are ignored.
     */
    private function isSimilar(?string $first, ?string $second): bool
    {
        $first = preg_replace('/[^\p{L}\p{N}]+/u', '', Str::lower($first ?? '')) ?? '';
        $second = preg_replace('/[^\p{L}\p{N}]+/u', '', Str::lower($second ?? '')) ?? '';

        if ($first === '' || $second === '' || str_contains($first, $second) || str_contains($second, $first)) {
            return true;
        }

        similar_text($first, $second, $percent);

        return $percent >= 60;
    }
}
