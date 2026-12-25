<?php

namespace App\Http\Controllers\Tracking;

use App\Enums\AccountType;
use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\RecurringTransactions\StoreRecurringTransactionRequest;
use App\Http\Requests\Tracking\RecurringTransactions\UpdateRecurringTransactionRequest;
use App\Models\Account;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Support\Timezone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Str;
use Inertia\Response;

class RecurringTransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * Active ones come first, soonest first, then the archived ones.
     */
    public function index(Request $request): Response
    {
        $recurringTransactions = $request->user()->recurringTransactions()
            ->with(["account:id,name,currency", "category:id,name,color,icon", "category.logo"])
            ->orderByRaw("archived_at is not null")
            ->orderBy("next_on")
            ->get();

        Category::inheritColors($request->user(), $recurringTransactions->pluck("category"));

        return inertia("tracking/recurring-transactions/index", [
            "recurringTransactions" => $recurringTransactions,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * The account is the most recently created active cash account.
     */
    public function create(Request $request): Response
    {
        $account = $request->user()->accounts()
            ->whereNull("archived_at")
            ->where("type", AccountType::Cash)
            ->latest()
            ->first();

        return inertia("tracking/recurring-transactions/create", [
            ...$this->formOptions($request),
            "accountId" => $account?->id,
            "template" => $this->template($request),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * Schedules count from the next date, and one that is already due is processed right away.
     */
    public function store(StoreRecurringTransactionRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $recurring = $request->user()->recurringTransactions()->create([
            ...$validated,
            "starts_on" => $validated["next_on"],
            "timezone" => Timezone::of($request),
        ]);

        $created = $recurring->process();

        return to_route("recurring-transactions.index")->with("success", $this->savedMessage(__("Recurring transaction created."), $created));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, RecurringTransaction $recurringTransaction): Response
    {
        abort_unless($recurringTransaction->user_id === $request->user()->id, 404);

        return inertia("tracking/recurring-transactions/edit", [
            ...$this->formOptions($request),
            "recurringTransaction" => $recurringTransaction,
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * Changing the schedule makes it count from the new next date and clears the due mark. Unarchiving
     * it skips the dates it missed in the meantime, unless the user picked a new next date.
     */
    public function update(UpdateRecurringTransactionRequest $request, RecurringTransaction $recurringTransaction): RedirectResponse
    {
        abort_unless($recurringTransaction->user_id === $request->user()->id, 404);

        $archivedAt = $recurringTransaction->archived_at;

        $recurringTransaction->fill([
            ...$request->safe()->except(["archived", "original_next_on"]),
            "timezone" => Timezone::of($request),
        ]);

        if ($recurringTransaction->isDirty(["next_on", "frequency", "interval"])) {
            $recurringTransaction->starts_on = $recurringTransaction->next_on;
            $recurringTransaction->due_at = null;
        }

        if ($request->has("archived")) {
            $recurringTransaction->archived_at = $request->boolean("archived") ? ($recurringTransaction->archived_at ?? Date::now()) : null;
        }

        if ($recurringTransaction->archived_at !== null) {
            $recurringTransaction->due_at = null;
        }

        $keepsNextDate = ! $recurringTransaction->isDirty("next_on");

        $recurringTransaction->save();

        if ($archivedAt !== null && $recurringTransaction->archived_at === null && $keepsNextDate) {
            $recurringTransaction->skipMissedSince($archivedAt);
        }

        $created = $recurringTransaction->process();

        return to_route("recurring-transactions.index")->with("success", $this->savedMessage(__("Recurring transaction updated."), $created));
    }

    /**
     * Remove the specified resource from storage.
     *
     * The transactions created from it stay, unlinked.
     */
    public function destroy(Request $request, RecurringTransaction $recurringTransaction): RedirectResponse
    {
        abort_unless($recurringTransaction->user_id === $request->user()->id, 404);

        $recurringTransaction->delete();

        return to_route("recurring-transactions.index")
            ->with("success", __("Recurring transaction deleted."))
            ->with("undo", route("trash.restore", ["recurring-transactions", $recurringTransaction->id]));
    }

    /**
     * Create the transaction of the due occurrence.
     */
    public function confirm(Request $request, RecurringTransaction $recurringTransaction): RedirectResponse
    {
        abort_unless($recurringTransaction->user_id === $request->user()->id, 404);

        if ($recurringTransaction->due_at === null) {
            return back()->with("error", __("This recurring transaction isn't due."));
        }

        if ($recurringTransaction->account->archived_at !== null) {
            return back()->with("error", __("Unarchive the account to confirm this."));
        }

        if ($recurringTransaction->confirm() === null) {
            return back()->with("error", __("This occurrence was already confirmed or skipped."));
        }

        return back()->with("success", __("Transaction created."));
    }

    /**
     * Move past the due occurrence without creating its transaction.
     */
    public function skip(Request $request, RecurringTransaction $recurringTransaction): RedirectResponse
    {
        abort_unless($recurringTransaction->user_id === $request->user()->id, 404);

        if ($recurringTransaction->due_at === null) {
            return back()->with("error", __("This recurring transaction isn't due."));
        }

        if (! $recurringTransaction->skip()) {
            return back()->with("error", __("This occurrence was already confirmed or skipped."));
        }

        return back()->with("success", __("Skipped."));
    }

    /**
     * Get the fields of the transaction named by the `from` query string, so Make recurring on a
     * transaction's page opens the form filled in with them: monthly, starting a month after it.
     * Null when there is no such transaction of the user's, or it is a transfer.
     *
     * @return array{type: string, account_id: string, category_id: string|null, amount: numeric-string, description: string|null, next_on: string}|null
     */
    private function template(Request $request): ?array
    {
        $id = $request->query("from");

        if (! is_string($id) || ! Str::isUuid($id)) {
            return null;
        }

        $transaction = $request->user()->transactions()->whereNull("transaction_id")->find($id);

        if ($transaction === null) {
            return null;
        }

        return [
            "type" => $transaction->type->value,
            "account_id" => $transaction->account_id,
            "category_id" => $transaction->category_id,
            "amount" => $transaction->amount,
            "description" => $transaction->description,
            "next_on" => $transaction->occurred_at->setTimezone(Timezone::of($request))->addMonthNoOverflow()->toDateString(),
        ];
    }

    /**
     * Get the options the form chooses from.
     *
     * @return array{types: array<int, array{value: string, label: string}>, frequencies: array<int, array{value: string, label: string}>, accounts: array<int, array<string, mixed>>, categories: array<int, array<string, mixed>>}
     */
    private function formOptions(Request $request): array
    {
        return [
            "types" => array_map(
                fn (TransactionType $type): array => ["value" => $type->value, "label" => $type->label()],
                TransactionType::cases(),
            ),
            "frequencies" => array_map(
                fn (RecurringTransactionFrequency $frequency): array => ["value" => $frequency->value, "label" => $frequency->label()],
                RecurringTransactionFrequency::cases(),
            ),
            "accounts" => Account::optionsFor($request->user()),
            "categories" => Category::optionsFor($request->user()),
        ];
    }

    /**
     * Add how many transactions were caught up to a saved message.
     */
    private function savedMessage(string $message, int $created): string
    {
        if ($created === 0) {
            return $message;
        }

        return $message.' '.trans_choice('{1} 1 transaction was created.|[2,*] :count transactions were created.', $created);
    }
}
