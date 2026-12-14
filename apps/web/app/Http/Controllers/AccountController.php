<?php

namespace App\Http\Controllers;

use App\Enums\AccountType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Accounts\StoreAccountRequest;
use App\Http\Requests\Accounts\UpdateAccountRequest;
use App\Models\Account;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Response;

class AccountController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $accounts = $request->user()->accounts()->latest()->limit(100)->get();

        return inertia("accounts/index", [
            "accounts" => $accounts,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return inertia("accounts/create", [
            "types" => $this->types(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAccountRequest $request): RedirectResponse
    {
        $account = $request->user()->accounts()->create($request->validated());

        return to_route("accounts.show", $account)->with("success", __("Account created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Account $account): Response
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        return inertia("accounts/show", [
            "account" => $account,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Account $account): Response
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        return inertia("accounts/edit", [
            "account" => $account,
            "types" => $this->types(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateAccountRequest $request, Account $account): RedirectResponse
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        $account->fill($request->safe()->except("archived"));

        if ($request->has("archived")) {
            $account->archived_at = $request->boolean("archived") ? ($account->archived_at ?? Carbon::now()) : null;
        }

        $account->save();

        return to_route("accounts.show", $account)->with("success", __("Account updated."));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Account $account): RedirectResponse
    {
        abort_unless($account->user_id === $request->user()->id, 404);

        $account->delete();

        return to_route("accounts.index")->with("success", __("Account deleted."));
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
}
