<?php

namespace App\Http\Controllers\Tracking;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\Exports\ExportRequest;
use App\Models\Account;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use App\Support\Timezone;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    /**
     * Show the export page.
     */
    public function index(Request $request): Response
    {
        return inertia("tracking/exports/index", [
            "accounts" => Account::optionsFor($request->user()),
            "categories" => Category::optionsFor($request->user()),
            "tags" => Tag::optionsFor($request->user()),
        ]);
    }

    /**
     * Download the transactions that match the chosen filters as a CSV file, oldest first.
     *
     * Dates are in the user's timezone. Amounts are positive, with the type saying which way the
     * money went, so the file can be imported again with the "Amount and type columns" style. A
     * category filter also matches the category's subcategories.
     */
    public function download(ExportRequest $request): StreamedResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $timezone = Timezone::of($request);

        $categoryIds = ($validated["category_id"] ?? null)
            ? [$validated["category_id"], ...$user->categories()->whereKey($validated["category_id"])->firstOrFail()->descendantIds()]
            : [];

        $query = $user->transactions()
            ->with(["account:id,name,currency", "tags:id,name", "splits:id,transaction_id,category_id,amount", "transaction:id,account_id", "transaction.account:id,name"])
            ->when(($validated["type"] ?? null) === "transfer", fn (Builder $q) => $q->whereNotNull("transaction_id"))
            ->when(in_array($validated["type"] ?? null, ["income", "expense"], true), fn (Builder $q) => $q->where("type", $validated["type"])->whereNull("transaction_id"))
            ->when($validated["account_id"] ?? null, fn (Builder $q, string $accountId) => $q->where("account_id", $accountId))
            ->when($categoryIds, fn (Builder $q, array $categoryIds) => $q->inCategories($categoryIds))
            ->when($validated["tag_id"] ?? null, fn (Builder $q, string $tagId) => $q->whereHas("tags", fn (Builder $q) => $q->whereKey($tagId)))
            ->when($validated["from"] ?? null, fn (Builder $q, string $from) => $q->where("occurred_at", ">=", Carbon::parse($from, $timezone)->startOfDay()->utc()))
            ->when($validated["to"] ?? null, fn (Builder $q, string $to) => $q->where("occurred_at", "<", Carbon::parse($to, $timezone)->addDay()->startOfDay()->utc()))
            ->orderBy("occurred_at")
            ->orderBy("created_at")
            ->orderBy("id");

        $categoryPaths = array_column(Category::optionsFor($user), "label", "value");

        return response()->streamDownload(function () use ($query, $timezone, $categoryPaths): void {
            $output = fopen("php://output", "w");

            if ($output === false) {
                throw new RuntimeException("The export could not be written.");
            }

            fputcsv($output, ["Date", "Type", "Amount", "Currency", "Account", "Category", "Description", "Tags", "Transfer account"], escape: "");

            $query->lazy(500)->each(fn (Transaction $transaction) => fputcsv($output, [
                $transaction->occurred_at->copy()->setTimezone($timezone)->format("Y-m-d H:i"),
                $transaction->type->value,
                $transaction->amount,
                $transaction->account->currency->value,
                $this->text($transaction->account->name),
                $this->text($this->category($transaction, $categoryPaths)),
                $this->text($transaction->description ?? ""),
                $this->text($transaction->tags->pluck("name")->implode(", ")),
                $this->text($transaction->transaction?->account->name ?? ""),
            ], escape: ""));

            fclose($output);
        }, "transactions-".Carbon::now($timezone)->format("Y-m-d").".csv", ["Content-Type" => "text/csv; charset=UTF-8"]);
    }

    /**
     * Get the category cell: the category's path, or for a split transaction each part's category
     * path and amount. For example:
     *
     *     $this->category($transaction, $categoryPaths); // "Living / Food: 2000.00; Household: 700.00"
     *
     * @param  array<string, string>  $categoryPaths
     */
    private function category(Transaction $transaction, array $categoryPaths): string
    {
        if ($transaction->splits->isEmpty()) {
            return $transaction->category_id ? ($categoryPaths[$transaction->category_id] ?? "") : "";
        }

        return $transaction->splits
            ->map(fn (TransactionSplit $split): string => ($split->category_id ? ($categoryPaths[$split->category_id] ?? "") : "").": {$split->amount}")
            ->implode("; ");
    }

    /**
     * Make a text cell safe to open in a spreadsheet.
     *
     * Text that starts with =, +, -, @, a tab or a carriage return would run as a formula in Excel
     * or Sheets, such as a merchant name from an imported bank statement, so it gets a leading quote.
     */
    private function text(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'{$value}" : $value;
    }
}
