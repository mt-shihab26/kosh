<?php

namespace App\Http\Controllers\Tracking;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\Imports\PreviewImportRequest;
use App\Http\Requests\Tracking\Imports\ReadImportColumnsRequest;
use App\Http\Requests\Tracking\Imports\StoreImportRequest;
use App\Jobs\ImportTransactions;
use App\Models\Account;
use App\Models\Category;
use App\Support\CsvFile;
use App\Support\Timezone;
use App\Support\TransactionImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use RuntimeException;

class ImportController extends Controller
{
    /**
     * Show the import page.
     *
     * Importing takes a file, its matched columns, a preview, then the import. Nothing is kept
     * on the server between the steps; the browser sends the file with each one.
     */
    public function index(Request $request): Response
    {
        return inertia("tracking/imports/index", [
            "accounts" => Account::optionsFor($request->user()),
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
            "sample" => array_slice($csv->rows, 0, 5),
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
        $account = $request->user()->accounts()->findOrFail($request->string("account_id")->toString());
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
    public function store(StoreImportRequest $request): RedirectResponse
    {
        $account = $request->user()->accounts()->whereNull("archived_at")->findOrFail($request->string("account_id")->toString());

        $this->read($request->file("file"));

        $path = $request->file("file")->storeAs("imports", Str::uuid7()->toString().".csv", "local");

        if ($path === false) {
            throw new RuntimeException("The import file could not be stored.");
        }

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
