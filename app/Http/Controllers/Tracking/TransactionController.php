<?php

namespace App\Http\Controllers\Tracking;

use App\Enums\AccountType;
use App\Enums\FileCollection;
use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\Transactions\IndexTransactionRequest;
use App\Http\Requests\Tracking\Transactions\StoreTransactionRequest;
use App\Http\Requests\Tracking\Transactions\UpdateTransactionRequest;
use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\File;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use App\Models\User;
use App\Support\Decimal;
use App\Support\Timezone;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Response;

class TransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexTransactionRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);

        $defaults = [
            "search" => "",
            "type" => "",
            "account_id" => "",
            "category_id" => "",
            "tag_id" => "",
            "from" => Carbon::today($timezone)->startOfMonth()->toDateString(),
            "to" => Carbon::today($timezone)->toDateString(),
            "sort" => "latest",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "type" => $validated["type"] ?? $defaults["type"],
            "account_id" => $validated["account_id"] ?? $defaults["account_id"],
            "category_id" => $validated["category_id"] ?? $defaults["category_id"],
            "tag_id" => $validated["tag_id"] ?? $defaults["tag_id"],
            "from" => $request->has("from") ? ($validated["from"] ?? "") : $defaults["from"],
            "to" => $request->has("to") ? ($validated["to"] ?? "") : $defaults["to"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $categoryIds = $filters["category_id"]
            ? [$filters["category_id"], ...$request->user()->categories()->whereKey($filters["category_id"])->firstOrFail()->descendantIds()]
            : [];

        $query = $request->user()->transactions()
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereContains("description", $search)->orWhereHas("category", fn (Builder $q) => $q->whereContains("name", $search))->orWhereHas("tags", fn (Builder $q) => $q->whereContains("name", $search))->when($this->searchedAmount($search), fn (Builder $q, string $amount) => $q->orWhere("amount", $amount))))
            ->when($filters["type"] === "transfer", fn (Builder $q) => $q->whereNotNull("transaction_id"))
            ->when(in_array($filters["type"], ["income", "expense"], true), fn (Builder $q) => $q->where("type", $filters["type"])->whereNull("transaction_id"))
            ->when($filters["account_id"], fn (Builder $q, string $accountId) => $q->where("account_id", $accountId))
            ->when($categoryIds, fn (Builder $q, array $categoryIds) => $q->inCategories($categoryIds))
            ->when($filters["tag_id"], fn (Builder $q, string $tagId) => $q->whereHas("tags", fn (Builder $q) => $q->whereKey($tagId)))
            ->when($filters["from"], fn (Builder $q, string $from) => $q->where("occurred_at", ">=", Carbon::parse($from, $timezone)->startOfDay()->utc()))
            ->when($filters["to"], fn (Builder $q, string $to) => $q->where("occurred_at", "<", Carbon::parse($to, $timezone)->addDay()->startOfDay()->utc()));

        $transactions = (clone $query)
            ->with(["account:id,name,currency", "category:id,name,color,icon", "category.logo", "transaction:id,account_id", "transaction.account:id,name"])
            ->withCount("splits")
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->orderByDesc("occurred_at")->orderByDesc("created_at")->orderByDesc("id"))
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->orderBy("occurred_at")->orderBy("created_at")->orderBy("id"))
            ->when($filters["sort"] === "amount_desc", fn (Builder $q) => $q->orderByDesc("amount")->orderByDesc("occurred_at")->orderBy("id"))
            ->when($filters["sort"] === "amount_asc", fn (Builder $q) => $q->orderBy("amount")->orderByDesc("occurred_at")->orderBy("id"))
            ->paginate(50)
            ->withQueryString();

        Category::inheritColors($request->user(), $transactions->pluck("category"));

        return inertia("tracking/transactions/index", [
            "transactions" => $transactions,
            "days" => in_array($filters["sort"], ["latest", "oldest"], true) ? $this->dayTotals($query, $transactions->getCollection(), $timezone) : null,
            "types" => $this->types(),
            "accounts" => $this->accountOptions($request->user()),
            "categories" => $this->categoryOptions($request->user()),
            "tags" => Tag::optionsFor($request->user()),
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * The account is the active one in the "account" query, else the active account of the last
     * recorded transaction, else the most recently created active cash account.
     */
    public function create(Request $request): Response
    {
        $accountId = $request->query("account");
        $account = is_string($accountId) && Str::isUuid($accountId)
            ? $request->user()->accounts()->whereNull("archived_at")->find($accountId)
            : null;

        $account ??= $request->user()->transactions()
            ->whereHas("account", fn (Builder $q) => $q->whereNull("archived_at"))
            ->latest()
            ->first()
            ?->account;

        $account ??= $request->user()->accounts()
            ->whereNull("archived_at")
            ->where("type", AccountType::Cash)
            ->latest()
            ->first();

        return inertia("tracking/transactions/create", [
            "types" => $this->types(),
            "accounts" => $this->accountOptions($request->user()),
            "categories" => $this->categoryOptions($request->user()),
            "accountId" => $account?->id,
            "tags" => Tag::optionsFor($request->user()),
            "topCategories" => $this->topCategories($request->user()),
            "suggestions" => $this->categorySuggestions($request->user()),
            "template" => $this->template($request),
            "rates" => $request->user()->exchangeRatesToBase(),
            "attachmentLimits" => $this->attachmentLimits(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * The attachments are saved together with the transaction, so when one can't be stored nothing
     * is created and trying again doesn't make a second transaction.
     */
    public function store(StoreTransactionRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $transaction = DB::transaction(function () use ($request, $validated): Transaction {
            if ($validated["type"] === "transfer") {
                $transaction = $this->saveTransfer($request->user(), $validated);
            } else {
                $transaction = $request->user()->transactions()->create([
                    ...$this->sharedAttributes($validated),
                    "type" => $validated["type"],
                    "account_id" => $validated["account_id"],
                    "category_id" => ($validated["splits"] ?? []) === [] ? ($validated["category_id"] ?? null) : null,
                ]);

                $this->saveSplits($transaction, $validated["splits"] ?? []);
            }

            $this->saveAttachments($request, $transaction, []);

            return $transaction;
        });

        $this->saveTags($request, $transaction);
        Budget::notifyIfCrossed($request->user(), Carbon::today(Timezone::of($request)));

        if ($request->boolean("add_another")) {
            return to_route("transactions.create", ["account" => $validated["account_id"]])->with("success", __("Transaction created."));
        }

        return to_route("transactions.show", $transaction)->with("success", __("Transaction created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Transaction $transaction): Response
    {
        abort_unless($transaction->user_id === $request->user()->id, 404);

        $transaction->load(["account", "category.logo", "splits.category.logo", "files", "tags:id,name,color", "transaction.account", "transaction.files", "recurringTransaction:id,description"]);

        Category::inheritColors($request->user(), [$transaction->category, ...$transaction->splits->pluck("category")]);

        return inertia("tracking/transactions/show", [
            "transaction" => $transaction,
            "categoryAncestors" => $this->categoryAncestors($transaction->category),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Transaction $transaction): Response
    {
        abort_unless($transaction->user_id === $request->user()->id, 404);

        $transaction->load(["files", "tags:id,name,color", "splits:id,transaction_id,category_id,amount", "transaction:id,account_id,type,amount", "transaction.files"]);

        return inertia("tracking/transactions/edit", [
            "transaction" => $transaction,
            "types" => $this->types(),
            "accounts" => $this->accountOptions($request->user()),
            "categories" => $this->categoryOptions($request->user()),
            "tags" => Tag::optionsFor($request->user()),
            "rates" => $request->user()->exchangeRatesToBase(),
            "attachmentLimits" => $this->attachmentLimits(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * Turning a transfer into income or expense moves the attachments of its
     * other side to this one and deletes the other side, and turning income
     * or expense into a transfer creates one. The attachments are saved
     * together with the rest, so a failed upload changes nothing.
     */
    public function update(UpdateTransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        abort_unless($transaction->user_id === $request->user()->id, 404);

        $validated = $request->validated();

        DB::transaction(function () use ($request, $validated, $transaction): void {
            $other = $transaction->transaction;

            if ($validated["type"] === "transfer") {
                $isIncomingSide = $other !== null && $transaction->type === TransactionType::Income;

                $this->saveTransfer(
                    $request->user(),
                    $validated,
                    $isIncomingSide ? $other : $transaction,
                    $isIncomingSide ? $transaction : $other,
                );

                $this->saveSplits($transaction, []);
            } else {
                $transaction->fill([
                    ...$this->sharedAttributes($validated),
                    "type" => $validated["type"],
                    "account_id" => $validated["account_id"],
                    "category_id" => ($validated["splits"] ?? []) === [] ? ($validated["category_id"] ?? null) : null,
                    "transaction_id" => null,
                    "exchange_rate" => null,
                ])->save();

                $this->saveSplits($transaction, $validated["splits"] ?? []);

                if ($other !== null) {
                    $other->files()->update(["fileable_id" => $transaction->id]);
                    $other->forceDelete();
                }
            }

            $this->saveAttachments($request, $transaction, $validated["remove_attachments"] ?? []);
        });

        $this->saveTags($request, $transaction->refresh());
        Budget::notifyIfCrossed($request->user(), Carbon::today(Timezone::of($request)));

        return to_route("transactions.show", $transaction)->with("success", __("Transaction updated."));
    }

    /**
     * Remove the specified resource from storage.
     *
     * Deleting one side of a transfer deletes the other side with it.
     */
    public function destroy(Request $request, Transaction $transaction): RedirectResponse
    {
        abort_unless($transaction->user_id === $request->user()->id, 404);

        $entered = $transaction->transaction_id === null
            ? $transaction
            : Transaction::findOrFail($transaction->transaction_id);

        $entered->delete();

        return to_route("transactions.index")
            ->with("success", __("Transaction deleted."))
            ->with("undo", route("trash.restore", ["transactions", $entered->id]));
    }

    /**
     * Create or update both sides of a transfer and link them to each other.
     *
     * The outgoing side is an expense on the source account and the incoming
     * side is income on the destination account.
     * Between currencies, the incoming side gets to_amount, what arrived in its currency, and both
     * sides get the rate the two amounts give.
     *
     * @param  array<string, mixed>  $validated
     */
    private function saveTransfer(User $user, array $validated, ?Transaction $outgoing = null, ?Transaction $incoming = null): Transaction
    {
        $attributes = [
            ...$this->sharedAttributes($validated),
            "category_id" => null,
            "exchange_rate" => isset($validated["to_amount"]) ? Decimal::rate(Decimal::from($validated["to_amount"]), Decimal::from($validated["amount"])) : null,
        ];

        $outgoing ??= new Transaction;
        $outgoing->fill([...$attributes, "type" => TransactionType::Expense, "account_id" => $validated["account_id"]]);
        $outgoing->user()->associate($user);
        $outgoing->save();

        $incoming ??= new Transaction;
        $incoming->fill([...$attributes, "amount" => $validated["to_amount"] ?? $validated["amount"], "type" => TransactionType::Income, "account_id" => $validated["to_account_id"], "transaction_id" => $outgoing->id]);
        $incoming->user()->associate($user);
        $incoming->save();

        if ($outgoing->transaction_id !== $incoming->id) {
            $outgoing->update(["transaction_id" => $incoming->id]);
        }

        return $outgoing;
    }

    /**
     * Get the income and expense of each day on the page, per currency, counting every
     * matching transaction on that day, including the ones on other pages.
     *
     * Days are the user's local days. Transfers between the user's own accounts are left out,
     * since no money comes in or goes out. For example:
     *
     *     // ["2026-12-15" => ["BDT" => ["income" => "5000.00", "expense" => "2000.00"]]]
     *
     * @param  HasMany<Transaction, User>  $query
     * @param  EloquentCollection<int, Transaction>  $page
     * @return array<string, array<string, array{income: numeric-string, expense: numeric-string}>>
     */
    private function dayTotals(HasMany $query, EloquentCollection $page, string $timezone): array
    {
        if ($page->isEmpty()) {
            return [];
        }

        $first = $page->min("occurred_at")->copy()->setTimezone($timezone)->startOfDay();
        $last = $page->max("occurred_at")->copy()->setTimezone($timezone)->addDay()->startOfDay();

        $transactions = (clone $query)
            ->with("account:id,currency")
            ->whereNull("transaction_id")
            ->where("occurred_at", ">=", $first->utc())
            ->where("occurred_at", "<", $last->utc())
            ->get(["id", "account_id", "type", "amount", "occurred_at"]);

        $totals = [];

        foreach ($transactions as $transaction) {
            $day = $transaction->occurred_at->copy()->setTimezone($timezone)->toDateString();
            $currency = $transaction->account->currency->value;
            $totals[$day][$currency] ??= ["income" => "0.00", "expense" => "0.00"];

            if ($transaction->type === TransactionType::Income) {
                $totals[$day][$currency]["income"] = bcadd($totals[$day][$currency]["income"], $transaction->amount, 2);
            } elseif ($transaction->type === TransactionType::Expense) {
                $totals[$day][$currency]["expense"] = bcadd($totals[$day][$currency]["expense"], $transaction->amount, 2);
            }
        }

        foreach ($totals as &$currencies) {
            ksort($currencies);
        }

        unset($currencies);

        return $totals;
    }

    /**
     * Get the attributes both sides of a transfer share with a plain transaction.
     *
     * @param  array<string, mixed>  $validated
     * @return array{amount: mixed, occurred_at: mixed, description: mixed}
     */
    private function sharedAttributes(array $validated): array
    {
        return [
            "amount" => $validated["amount"],
            "occurred_at" => Carbon::parse($validated["occurred_at"])->utc(),
            "description" => $validated["description"] ?? null,
        ];
    }

    /**
     * Get the transaction types, plus transfer, as options for the form.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function types(): array
    {
        return [
            ...array_map(
                fn (TransactionType $type): array => ["value" => $type->value, "label" => $type->label()],
                TransactionType::cases(),
            ),
            ["value" => "transfer", "label" => __("Transfer")],
        ];
    }

    /**
     * Get how many files a transaction can have and how big each can be, for the form.
     *
     * @return array{count: int, sizeMb: int}
     */
    private function attachmentLimits(): array
    {
        return [
            "count" => config()->integer("limits.attachment_count_per_transaction"),
            "sizeMb" => config()->integer("limits.attachment_size_mb"),
        ];
    }

    /**
     * Save the uploaded attachments on the transaction and delete the ones marked for removal, last,
     * since a stored file can't be brought back when a later step fails.
     *
     * The files to remove come from the validated request, which checked that they belong to the
     * transaction or the other side of its transfer.
     *
     * @param  array<int, string>  $removeIds
     */
    private function saveAttachments(Request $request, Transaction $transaction, array $removeIds): void
    {
        foreach ($request->file("attachments", []) as $upload) {
            File::saveUpload($transaction, $upload, FileCollection::Attachments);
        }

        File::query()
            ->whereIn("id", $removeIds)
            ->where("user_id", $transaction->user_id)
            ->get()
            ->each->forceDelete();
    }

    /**
     * Replace the transaction's parts with these. No parts leaves it with its own category, or none.
     *
     * @param  array<int, array{category_id: string, amount: numeric-string}>  $splits
     */
    private function saveSplits(Transaction $transaction, array $splits): void
    {
        $transaction->splits()->delete();
        $transaction->splits()->createMany(array_map(fn (array $split): array => [
            "category_id" => $split["category_id"],
            "amount" => $split["amount"],
        ], $splits));
    }

    /**
     * Give the transaction, and the other side of its transfer, the tags from the request, making
     * the ones the user doesn't have yet.
     */
    private function saveTags(Request $request, Transaction $transaction): void
    {
        $names = $request->array("tags");

        $transaction->syncTagNames($names);
        $transaction->transaction?->syncTagNames($names);
    }

    /**
     * Get the user's accounts as options for the form and filters.
     *
     * @return array<int, array{value: string, label: string, currency: string, color: string|null, icon: string|null, logo: string|null, archived: bool}>
     */
    private function accountOptions(User $user): array
    {
        return $user->accounts()
            ->with("logo")
            ->orderBy("name")
            ->get(["id", "name", "color", "icon", "currency", "archived_at"])
            ->map(fn (Account $account): array => [
                "value" => $account->id,
                "label" => $account->name,
                "currency" => $account->currency->value,
                "color" => $account->color?->value,
                "icon" => $account->icon?->value,
                "logo" => $account->logo?->url,
                "archived" => $account->archived_at !== null,
            ])
            ->all();
    }

    /**
     * Get the user's categories as options for the form and filters, labelled with their full path.
     *
     * A category with no color of its own gets the color of its nearest ancestor that has one.
     *
     * @return array<int, array{value: string, label: string, name: string, parent: string|null, color: string|null, icon: string|null, logo: string|null, archived: bool}>
     */
    private function categoryOptions(User $user): array
    {
        $all = $user->categories()
            ->with("logo")
            ->get(["id", "name", "category_id", "color", "icon", "archived_at"])
            ->keyBy("id");

        return $all
            ->map(function (Category $category) use ($all): array {
                $names = [$category->name];
                $color = $category->color;
                $parentId = $category->category_id;

                while ($parentId !== null && $all->has($parentId)) {
                    array_unshift($names, $all[$parentId]->name);
                    $color ??= $all[$parentId]->color;
                    $parentId = $all[$parentId]->category_id;
                }

                return [
                    "value" => $category->id,
                    "label" => implode(" › ", $names),
                    "name" => $category->name,
                    "parent" => $category->category_id,
                    "color" => $color?->value,
                    "icon" => $category->icon?->value,
                    "logo" => $category->logo?->url,
                    "archived" => $category->archived_at !== null,
                ];
            })
            ->sortBy("label", SORT_NATURAL | SORT_FLAG_CASE)
            ->values()
            ->all();
    }

    /**
     * Get the ids of the user's 8 most used active categories for income and for expenses, most used
     * first, in one grouped query. For example:
     *
     *     // ["income" => ["<category id>", ...], "expense" => ["<category id>", ...]]
     *
     * @return array{income: array<int, string>, expense: array<int, string>}
     */
    private function topCategories(User $user): array
    {
        $rows = $user->transactions()
            ->join("categories", "categories.id", "=", "transactions.category_id")
            ->whereNull("categories.deleted_at")
            ->whereNull("categories.archived_at")
            ->whereNull("transactions.transaction_id")
            ->selectRaw("transactions.type as type, transactions.category_id as category_id, count(*) as uses")
            ->groupBy("transactions.type", "transactions.category_id")
            ->orderByDesc("uses")
            ->toBase()
            ->get();

        $top = ["income" => [], "expense" => []];

        foreach ($rows as $row) {
            if (isset($top[$row->type]) && count($top[$row->type]) < 8) {
                $top[$row->type][] = $row->category_id;
            }
        }

        return $top;
    }

    /**
     * Read a search as an amount when it is one, such as "1500", "1,500" or "1500.50", so the list
     * also finds transactions of exactly that amount. Null for any other search.
     *
     * @return numeric-string|null
     */
    private function searchedAmount(string $search): ?string
    {
        $number = str_replace([",", " "], "", $search);

        return preg_match('/^\d{1,13}(\.\d{1,2})?$/', $number) === 1 ? Decimal::from($number) : null;
    }

    /**
     * Get the fields of the transaction named by the `from` query string, so Repeat on a transaction's
     * page opens the form filled in with them. A transfer is read from the side money leaves, and
     * attachments and the date are left out. Null when there is no such transaction of the user's.
     *
     * @return array{type: string, account_id: string, to_account_id: string|null, category_id: string|null, amount: numeric-string, to_amount: numeric-string|null, description: string|null, tags: array<int, string>, splits: array<int, array{category_id: string|null, amount: numeric-string}>}|null
     */
    private function template(Request $request): ?array
    {
        $id = $request->query("from");

        if (! is_string($id) || ! Str::isUuid($id)) {
            return null;
        }

        $transaction = $request->user()->transactions()->with(["tags:id,name", "splits:id,transaction_id,category_id,amount", "transaction:id,account_id,type,amount"])->find($id);

        if ($transaction === null) {
            return null;
        }

        $other = $transaction->transaction;
        [$outgoing, $incoming] = $other !== null && $transaction->type === TransactionType::Income
            ? [$other, $transaction]
            : [$transaction, $other];

        return [
            "type" => $other !== null ? "transfer" : $transaction->type->value,
            "account_id" => $outgoing->account_id,
            "to_account_id" => $incoming?->account_id,
            "category_id" => $transaction->category_id,
            "amount" => $outgoing->amount,
            "to_amount" => $incoming?->amount,
            "description" => $transaction->description,
            "tags" => $transaction->tags->pluck("name")->all(),
            "splits" => array_map(fn (TransactionSplit $split): array => ["category_id" => $split->category_id, "amount" => $split->amount], $transaction->splits->all()),
        ];
    }

    /**
     * Get the category last used with each of the user's recent descriptions, so the form can fill
     * the category in when a description is typed again. Only the 300 latest descriptions count,
     * matched without case, and only active categories are suggested. For example:
     *
     *     // [["description" => "lunch", "type" => "expense", "category_id" => "<category id>"]]
     *
     * @return array<int, array{description: string, type: string, category_id: string}>
     */
    private function categorySuggestions(User $user): array
    {
        return $user->transactions()
            ->join("categories", "categories.id", "=", "transactions.category_id")
            ->whereNull("categories.deleted_at")
            ->whereNull("categories.archived_at")
            ->whereNull("transactions.transaction_id")
            ->whereNotNull("transactions.description")
            ->latest("transactions.occurred_at")
            ->limit(2000)
            ->toBase()
            ->get(["transactions.description", "transactions.type", "transactions.category_id"])
            ->unique(fn (object $row): string => $row->type."|".mb_strtolower(trim($row->description)))
            ->take(300)
            ->map(fn (object $row): array => [
                "description" => mb_strtolower(trim($row->description)),
                "type" => $row->type,
                "category_id" => $row->category_id,
            ])
            ->values()
            ->all();
    }

    /**
     * Get the categories above the given one, from its parent up to the top-level category.
     *
     * @return array<int, array{id: string, name: string}>
     */
    private function categoryAncestors(?Category $category): array
    {
        if ($category === null) {
            return [];
        }

        return array_map(
            fn (Category $ancestor): array => ["id" => $ancestor->id, "name" => $ancestor->name],
            $category->ancestors(),
        );
    }
}
