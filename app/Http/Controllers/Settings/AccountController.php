<?php

namespace App\Http\Controllers\Settings;

use App\Enums\AccountType;
use App\Enums\Currency;
use App\Enums\FileCollection;
use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Accounts\BalanceAdjustmentRequest;
use App\Http\Requests\Settings\Accounts\IndexAccountRequest;
use App\Http\Requests\Settings\Accounts\ShowAccountRequest;
use App\Http\Requests\Settings\Accounts\StoreAccountRequest;
use App\Http\Requests\Settings\Accounts\UpdateAccountRequest;
use App\Models\Account;
use App\Models\Category;
use App\Models\File;
use App\Models\RecurringTransaction;
use App\Support\Decimal;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class AccountController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexAccountRequest $request): Response
    {
        $validated = $request->validated();

        $defaults = [
            "search" => "",
            "type" => "",
            "status" => "active",
            "sort" => "latest",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "type" => $validated["type"] ?? $defaults["type"],
            "status" => $validated["status"] ?? $defaults["status"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $accounts = $request->user()->accounts()
            ->with("logo")
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereContains("name", $search)->orWhereContains("description", $search)))
            ->when($filters["type"], fn (Builder $q, string $type) => $q->where("type", $type))
            ->when($filters["status"] === "active", fn (Builder $q) => $q->whereNull("archived_at"))
            ->when($filters["status"] === "archived", fn (Builder $q) => $q->whereNotNull("archived_at"))
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->latest())
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->oldest())
            ->when($filters["sort"] === "name_asc", fn (Builder $q) => $q->orderBy("name"))
            ->when($filters["sort"] === "name_desc", fn (Builder $q) => $q->orderByDesc("name"))
            ->limit(100)
            ->get();

        $balances = $request->user()->balances();

        return inertia("settings/accounts/index", [
            "accounts" => $accounts,
            "balances" => $balances,
            "combined" => $request->user()->combinedBalance($balances, $request->user()->balances(...AccountType::liabilities())),
            "accountBalances" => $request->user()->accountBalances(),
            "types" => $this->types(),
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return inertia("settings/accounts/create", [
            "types" => $this->types(),
            "currencies" => $this->currencies(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAccountRequest $request): RedirectResponse
    {
        $account = $request->user()->accounts()->create($request->safe()->except(["logo", "remove_logo"]));

        $this->saveLogo($request, $account);

        return to_route("accounts.show", $account)->with("success", __("Account created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(ShowAccountRequest $request, Account $account): Response
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        [$from, $to] = $request->bounds();

        $account->load("logo")->loadCount("transactions");

        $recentTransactions = $account->transactions()
            ->when($from, fn (Builder $q, Carbon $from) => $q->where("occurred_at", ">=", $from))
            ->when($to, fn (Builder $q, Carbon $to) => $q->where("occurred_at", "<", $to))
            ->with(["account:id,name,currency", "category:id,name,color,icon", "category.logo", "transaction:id,account_id", "transaction.account:id,name"])
            ->withCount("splits")
            ->orderByDesc("occurred_at")
            ->orderByDesc("created_at")
            ->limit(10)
            ->get();

        Category::inheritColors($request->user(), $recentTransactions->pluck("category"));

        return inertia("settings/accounts/show", [
            "account" => $account,
            "balance" => $account->balance(),
            "recentTransactions" => $recentTransactions,
            "totals" => $this->totals($account, $from, $to),
            "period" => $request->period(),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Account $account): Response
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        $account->load("logo");

        return inertia("settings/accounts/edit", [
            "account" => $account,
            "currencyLocked" => $account->hasHistory(),
            "types" => $this->types(),
            "currencies" => $this->currencies(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * Unarchiving the account skips the dates its recurring transactions missed in the meantime, so
     * they go on from their next date instead of catching up.
     */
    public function update(UpdateAccountRequest $request, Account $account): RedirectResponse
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        $account->fill($request->safe()->except(["archived", "logo", "remove_logo"]));

        if ($request->has("archived")) {
            $account->archived_at = $request->boolean("archived") ? ($account->archived_at ?? Carbon::now()) : null;
        }

        $isUnarchived = $account->isDirty("archived_at") && $account->archived_at === null;

        DB::transaction(function () use ($account, $isUnarchived): void {
            if ($isUnarchived) {
                RecurringTransaction::query()->where("account_id", $account->id)->get()->each->skipMissed();
            }

            $account->save();
        });

        $this->saveLogo($request, $account);

        return to_route("accounts.show", $account)->with("success", __("Account updated."));
    }

    /**
     * Bring the account to its actual balance with one income or expense for the difference.
     *
     * The transaction has no category, so it stays out of category reports and budgets, and it's
     * described as a balance adjustment. Nothing is created when the balance is already right.
     */
    public function adjustBalance(BalanceAdjustmentRequest $request, Account $account): RedirectResponse
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        if ($account->archived_at !== null) {
            return back()->with("error", __("Unarchive the account to adjust its balance."));
        }

        $difference = bcsub(Decimal::from($request->validated("balance")), $account->balance(), 2);

        if (bccomp($difference, "0", 2) === 0) {
            return back()->with("success", __("The balance is already right."));
        }

        $request->user()->transactions()->create([
            "account_id" => $account->id,
            "type" => bccomp($difference, "0", 2) > 0 ? TransactionType::Income : TransactionType::Expense,
            "amount" => ltrim($difference, "-"),
            "occurred_at" => Carbon::now(),
            "description" => __("Balance adjustment"),
        ]);

        return back()->with("success", __("Balance adjusted."));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Account $account): RedirectResponse
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        if ($account->transactions()->exists()) {
            return back()->with("error", __("Delete or move its transactions first."));
        }

        $account->delete();

        return to_route("accounts.index")
            ->with("success", __("Account deleted."))
            ->with("undo", route("trash.restore", ["accounts", $account->id]));
    }

    /**
     * Save the uploaded logo in place of the old one, or delete the logo when asked to.
     *
     * The account shows either a logo or an icon, never both: uploading a logo clears the
     * icon, and choosing an icon deletes the logo.
     */
    private function saveLogo(Request $request, Account $account): void
    {
        if ($request->hasFile("logo")) {
            $oldLogo = $account->logo;

            File::saveUpload($account, $request->file("logo"), FileCollection::AccountLogos);
            $oldLogo?->forceDelete();

            $account->update(["icon" => null]);

            return;
        }

        if ($request->boolean("remove_logo") || $account->icon !== null) {
            $account->logo?->forceDelete();
        }
    }

    /**
     * Get the account types as options for the form.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function types(): array
    {
        return array_map(
            fn (AccountType $type): array => ["value" => $type->value, "label" => $type->label()],
            AccountType::cases(),
        );
    }

    /**
     * Get the currencies as options for the form.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function currencies(): array
    {
        return array_map(
            fn (Currency $currency): array => ["value" => $currency->value, "label" => $currency->label()],
            Currency::cases(),
        );
    }

    /**
     * Get the account's income and expense between the given times, keyed by its currency like
     * category totals, so the page can show them the same way. Transfers count, since they move
     * money in or out of this account.
     *
     * @return array<string, array{income: numeric-string, expense: numeric-string}>
     */
    private function totals(Account $account, ?Carbon $from, ?Carbon $to): array
    {
        $row = $account->transactions()
            ->when($from, fn (Builder $q, Carbon $from) => $q->where("occurred_at", ">=", $from))
            ->when($to, fn (Builder $q, Carbon $to) => $q->where("occurred_at", "<", $to))
            ->selectRaw("sum(case when type = ? then amount else 0 end) as income", [TransactionType::Income->value])
            ->selectRaw("sum(case when type = ? then amount else 0 end) as expense", [TransactionType::Expense->value])
            ->toBase()
            ->first();

        return [
            $account->currency->value => [
                "income" => Decimal::from($row?->income),
                "expense" => Decimal::from($row?->expense),
            ],
        ];
    }
}
