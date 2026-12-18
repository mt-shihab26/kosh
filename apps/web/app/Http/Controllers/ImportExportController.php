<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportExport\ExportRequest;
use App\Http\Requests\ImportExport\PreviewImportRequest;
use App\Http\Requests\ImportExport\ReadImportColumnsRequest;
use App\Http\Requests\ImportExport\StoreImportRequest;
use App\Jobs\ImportTransactions;
use App\Models\Account;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Transaction;
use App\Support\CsvFile;
use App\Support\Timezone;
use App\Support\TransactionImport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ImportExportController extends Controller
{
    /**
     * Show the import and export page.
     *
     * Importing takes a file, its matched columns, a preview, then the import. Nothing is kept
     * on the server between the steps; the browser sends the file with each one.
     */
    public function index(Request $request): Response
    {
        return inertia("import-export/index", [
            "accounts" => Account::optionsFor($request->user()),
            "categories" => Category::optionsFor($request->user()),
            "tags" => Tag::optionsFor($request->user()),
            "dateFormats" => TransactionImport::DATE_FORMATS,
            "maxRows" => TransactionImport::MAX_ROWS,
        ]);
    }

    /**
     * Read the file's column names and first rows, and guess which column holds what.
     */
    public function columns(ReadImportColumnsRequest $request): JsonResponse
    {
        $csv = $this->read($request->file("file"));

        return response()->json([
            "header" => $csv->header,
            "sample" => array_values(array_slice($csv->rows, 0, 5)),
            "total" => count($csv->rows),
            "mapping" => TransactionImport::guessMapping($csv->header),
        ]);
    }

    /**
     * Read every row the way it would be imported, and flag the rows that can't be imported and
     * the ones that look like transactions the account already has.
     */
    public function preview(PreviewImportRequest $request): JsonResponse
    {
        $account = $request->user()->accounts()->findOrFail($request->string("account_id"));
        $timezone = Timezone::of($request);
        $import = new TransactionImport($request->user(), $account, $request->mapping(), $timezone);
        $rows = collect($import->parse($this->read($request->file("file"))));
        $duplicates = $import->duplicates($rows->all());
        $categoryPaths = array_column(Category::optionsFor($request->user()), "label", "value");

        $present = fn (array $row): array => [
            "row" => $row["row"],
            "date" => $row["occurred_at"]->copy()->setTimezone($timezone)->format("Y-m-d H:i"),
            "type" => $row["type"]->value,
            "amount" => $row["amount"],
            "description" => $row["description"],
            "category" => $row["category_id"] ? ($categoryPaths[$row["category_id"]] ?? null) : null,
        ];

        $valid = $rows->whereNull("error");
        $invalid = $rows->whereNotNull("error");

        return response()->json([
            "currency" => $account->currency->value,
            "total" => $rows->count(),
            "valid" => $valid->count(),
            "categorized" => $valid->whereNotNull("category_id")->count(),
            "invalidCount" => $invalid->count(),
            "invalid" => $invalid->take(200)->map(fn (array $row): array => Arr::only($row, ["row", "error"]))->values(),
            "duplicates" => $valid->filter(fn (array $row): bool => array_key_exists($row["row"], $duplicates))
                ->map(fn (array $row): array => [...$present($row), "existing" => $duplicates[$row["row"]]])
                ->values(),
            "sample" => $valid->reject(fn (array $row): bool => array_key_exists($row["row"], $duplicates))->take(10)->map($present)->values(),
        ]);
    }

    /**
     * Keep the file until the import is done and import it in the background.
     *
     * The user gets a notification when it finishes.
     */
    public function import(StoreImportRequest $request): RedirectResponse
    {
        $account = $request->user()->accounts()->whereNull("archived_at")->findOrFail($request->string("account_id"));

        $this->read($request->file("file"));

        $path = $request->file("file")->storeAs("imports", Str::uuid7()->toString().".csv", "local");

        ImportTransactions::dispatch(
            $request->user(),
            $account,
            $path,
            $request->mapping(),
            Timezone::of($request),
            array_map("intval", $request->array("skip")),
        );

        return to_route("transactions.index", ["account_id" => $account->id, "from" => "", "to" => ""])
            ->with("success", __("Importing into :account. You'll get a notification when it's done.", ["account" => $account->name]));
    }

    /**
     * Download the transactions that match the chosen filters as a CSV file, oldest first.
     *
     * Dates are in the user's timezone. Amounts are positive, with the type saying which way the
     * money went, so the file can be imported again with the "Amount and type columns" style. A
     * category filter also matches the category's subcategories.
     */
    public function export(ExportRequest $request): StreamedResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $timezone = Timezone::of($request);

        $categoryIds = ($validated["category_id"] ?? null)
            ? [$validated["category_id"], ...$user->categories()->whereKey($validated["category_id"])->firstOrFail()->descendantIds()]
            : [];

        $query = $user->transactions()
            ->with(["account:id,name,currency", "tags:id,name", "transaction:id,account_id", "transaction.account:id,name"])
            ->when(($validated["type"] ?? null) === "transfer", fn (Builder $q) => $q->whereNotNull("transaction_id"))
            ->when(in_array($validated["type"] ?? null, ["income", "expense"], true), fn (Builder $q) => $q->where("type", $validated["type"])->whereNull("transaction_id"))
            ->when($validated["account_id"] ?? null, fn (Builder $q, string $accountId) => $q->where("account_id", $accountId))
            ->when($categoryIds, fn (Builder $q, array $categoryIds) => $q->whereIn("category_id", $categoryIds))
            ->when($validated["tag_id"] ?? null, fn (Builder $q, string $tagId) => $q->whereHas("tags", fn (Builder $q) => $q->whereKey($tagId)))
            ->when($validated["from"] ?? null, fn (Builder $q, string $from) => $q->where("occurred_at", ">=", Carbon::parse($from, $timezone)->startOfDay()->utc()))
            ->when($validated["to"] ?? null, fn (Builder $q, string $to) => $q->where("occurred_at", "<", Carbon::parse($to, $timezone)->addDay()->startOfDay()->utc()))
            ->orderBy("occurred_at")
            ->orderBy("created_at");

        $categoryPaths = array_column(Category::optionsFor($user), "label", "value");

        return response()->streamDownload(function () use ($query, $timezone, $categoryPaths): void {
            $output = fopen("php://output", "w");

            fputcsv($output, ["Date", "Type", "Amount", "Currency", "Account", "Category", "Description", "Tags", "Transfer account"], escape: "");

            $query->lazy(500)->each(fn (Transaction $transaction) => fputcsv($output, [
                $transaction->occurred_at->copy()->setTimezone($timezone)->format("Y-m-d H:i"),
                $transaction->type->value,
                $transaction->amount,
                $transaction->account->currency->value,
                $transaction->account->name,
                $transaction->category_id ? ($categoryPaths[$transaction->category_id] ?? "") : "",
                $transaction->description ?? "",
                $transaction->tags->pluck("name")->implode(", "),
                $transaction->transaction?->account->name ?? "",
            ], escape: ""));

            fclose($output);
        }, "transactions-".Carbon::now($timezone)->format("Y-m-d").".csv", ["Content-Type" => "text/csv; charset=UTF-8"]);
    }

    /**
     * Read the uploaded CSV file, making sure it has column names and not too many rows.
     *
     * @throws ValidationException
     */
    private function read(UploadedFile $file): CsvFile
    {
        $csv = CsvFile::read($file->getRealPath());

        if ($csv->header === [] || $csv->rows === []) {
            throw ValidationException::withMessages(["file" => __("The file needs a row of column names and at least one row of transactions.")]);
        }

        if (count($csv->rows) > TransactionImport::MAX_ROWS) {
            throw ValidationException::withMessages(["file" => __("The file can have up to :max rows. Split it into smaller files.", ["max" => number_format(TransactionImport::MAX_ROWS)])]);
        }

        return $csv;
    }
}
