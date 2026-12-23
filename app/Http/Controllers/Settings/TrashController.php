<?php

namespace App\Http\Controllers\Settings;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TrashController extends Controller
{
    /**
     * The kinds of things that can be deleted and restored, by the name used in their URLs.
     *
     * @var array<string, class-string<Model>>
     */
    public const array KINDS = [
        'transactions' => Transaction::class,
        'accounts' => Account::class,
        'categories' => Category::class,
        'tags' => Tag::class,
        'budgets' => Budget::class,
        'recurring-transactions' => RecurringTransaction::class,
    ];

    /**
     * Show everything the user deleted, newest first, grouped by kind.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/trash/index', [
            'groups' => [
                ['kind' => 'transactions', 'title' => __('Transactions'), 'items' => $this->transactions($user)],
                ['kind' => 'accounts', 'title' => __('Accounts'), 'items' => $this->accounts($user)],
                ['kind' => 'categories', 'title' => __('Categories'), 'items' => $this->categories($user)],
                ['kind' => 'tags', 'title' => __('Tags'), 'items' => $this->tags($user)],
                ['kind' => 'budgets', 'title' => __('Budgets'), 'items' => $this->budgets($user)],
                ['kind' => 'recurring-transactions', 'title' => __('Recurring transactions'), 'items' => $this->recurringTransactions($user)],
            ],
        ]);
    }

    /**
     * Bring a deleted item back, with what was deleted along with it, unless something it needs is
     * still deleted or something new has taken its place.
     */
    public function restore(Request $request, string $kind, string $id): RedirectResponse
    {
        $model = $this->findTrashed($request->user(), $kind, $id);

        $blocker = $this->restoreBlocker($model);

        if ($blocker !== null) {
            return back()->with('error', $blocker);
        }

        DB::transaction(fn () => $model->restore());

        return back()->with('success', __('Restored.'));
    }

    /**
     * Delete a deleted item for good, with its files.
     */
    public function destroy(Request $request, string $kind, string $id): RedirectResponse
    {
        $model = $this->findTrashed($request->user(), $kind, $id);

        DB::transaction(fn () => $model->forceDelete());

        return to_route('trash.index')->with('success', __('Deleted forever.'));
    }

    /**
     * Find one of the user's deleted items of the given kind, or fail with a 404.
     */
    private function findTrashed(User $user, string $kind, string $id): Transaction|Account|Category|Tag|Budget|RecurringTransaction
    {
        abort_unless(array_key_exists($kind, self::KINDS), 404);

        /** @var Transaction|Account|Category|Tag|Budget|RecurringTransaction $model */
        $model = self::KINDS[$kind]::onlyTrashed()
            ->where('user_id', $user->id)
            ->findOrFail($id);

        return $model;
    }

    /**
     * Get why the item can't be restored yet, or null when it can.
     */
    private function restoreBlocker(Transaction|Account|Category|Tag|Budget|RecurringTransaction $model): ?string
    {
        return match (true) {
            $model instanceof Transaction => $this->deletedAccount($model->account_id)
                ?? $this->deletedCategory($model->category_id)
                ?? $this->deletedCategory($model->splits()->whereIn('category_id', Category::onlyTrashed()->select('id'))->value('category_id'))
                ?? $this->deletedAccount(Transaction::onlyTrashed()->where('transaction_id', $model->id)->value('account_id')),
            $model instanceof RecurringTransaction => $this->deletedAccount($model->account_id)
                ?? $this->deletedCategory($model->category_id),
            $model instanceof Account => $this->deletedCategory(RecurringTransaction::onlyTrashed()
                ->where('account_id', $model->id)
                ->where('deleted_at', $model->deleted_at)
                ->whereIn('category_id', Category::onlyTrashed()->select('id'))
                ->value('category_id')),
            $model instanceof Category => $this->deletedCategory($model->category_id),
            $model instanceof Budget => $this->deletedCategory($model->category_id) ?? $this->takenBudget($model),
            default => $this->takenTagName($model),
        };
    }

    /**
     * Get the message asking to restore the account first, when the one with this id is deleted.
     */
    private function deletedAccount(?string $id): ?string
    {
        $account = $id === null ? null : Account::onlyTrashed()->find($id);

        return $account === null ? null : "Restore the account \"{$account->name}\" first.";
    }

    /**
     * Get the message asking to restore the category first, when the one with this id is deleted.
     */
    private function deletedCategory(?string $id): ?string
    {
        $category = $id === null ? null : Category::onlyTrashed()->find($id);

        return $category === null ? null : "Restore the category \"{$category->name}\" first.";
    }

    /**
     * Get the message saying a budget for the same category and period exists, when one does.
     */
    private function takenBudget(Budget $budget): ?string
    {
        $isTaken = Budget::query()
            ->where('user_id', $budget->user_id)
            ->where('category_id', $budget->category_id)
            ->where('period', $budget->period)
            ->exists();

        return $isTaken ? 'You already have a budget for this category and period.' : null;
    }

    /**
     * Get the message saying another tag has the name, when one does, ignoring case.
     */
    private function takenTagName(Tag $tag): ?string
    {
        $isTaken = $tag->user->tags()
            ->pluck('name')
            ->contains(fn (string $name): bool => mb_strtolower($name) === mb_strtolower($tag->name));

        return $isTaken ? "You already have a tag named \"{$tag->name}\"." : null;
    }

    /**
     * Get the user's deleted transactions. Both sides of a transfer go and come back together, so
     * only the side the money left is listed.
     *
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function transactions(User $user): array
    {
        return Transaction::onlyTrashed()
            ->where('user_id', $user->id)
            ->where(fn (Builder $query) => $query
                ->whereNull('transaction_id')
                ->orWhere(fn (Builder $query) => $query
                    ->where('type', TransactionType::Expense)
                    ->whereHas('transaction', fn (Builder $query) => $query->withTrashed()->whereNotNull('transaction_id'))))
            ->with([
                'account' => fn ($query) => $query->withTrashed(),
                'category' => fn ($query) => $query->withTrashed(),
                'transaction' => fn ($query) => $query->withTrashed(),
                'transaction.account' => fn ($query) => $query->withTrashed(),
            ])
            ->latest('deleted_at')
            ->get()
            ->map(fn (Transaction $transaction): array => $this->item(
                $transaction,
                $transaction->description
                    ?? ($transaction->transaction !== null ? "Transfer to {$transaction->transaction->account->name}" : null)
                    ?? $transaction->category->name
                    ?? $transaction->type->label(),
                "{$transaction->account->currency->value} {$transaction->amount} · {$transaction->account->name} · {$transaction->occurred_at->toFormattedDateString()}",
            ))
            ->all();
    }

    /**
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function accounts(User $user): array
    {
        return Account::onlyTrashed()
            ->where('user_id', $user->id)
            ->latest('deleted_at')
            ->get()
            ->map(fn (Account $account): array => $this->item($account, $account->name, "{$account->type->label()} · {$account->currency->value}"))
            ->all();
    }

    /**
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function categories(User $user): array
    {
        return Category::onlyTrashed()
            ->where('user_id', $user->id)
            ->with(['category' => fn ($query) => $query->withTrashed()])
            ->latest('deleted_at')
            ->get()
            ->map(fn (Category $category): array => $this->item(
                $category,
                $category->name,
                $category->category === null ? __('Category') : __('Under :name', ['name' => $category->category->name]),
            ))
            ->all();
    }

    /**
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function tags(User $user): array
    {
        return Tag::onlyTrashed()
            ->where('user_id', $user->id)
            ->latest('deleted_at')
            ->get()
            ->map(fn (Tag $tag): array => $this->item($tag, $tag->name, $tag->description ?? ''))
            ->all();
    }

    /**
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function budgets(User $user): array
    {
        return Budget::onlyTrashed()
            ->where('user_id', $user->id)
            ->with(['category' => fn ($query) => $query->withTrashed()])
            ->latest('deleted_at')
            ->get()
            ->map(fn (Budget $budget): array => $this->item($budget, $budget->category->name, "{$budget->period->label()} · {$budget->currency->value} {$budget->amount}"))
            ->all();
    }

    /**
     * @return array<int, array{id: string, title: string, detail: string, deleted_at: string}>
     */
    private function recurringTransactions(User $user): array
    {
        return RecurringTransaction::onlyTrashed()
            ->where('user_id', $user->id)
            ->with(['account' => fn ($query) => $query->withTrashed(), 'category' => fn ($query) => $query->withTrashed()])
            ->latest('deleted_at')
            ->get()
            ->map(fn (RecurringTransaction $recurring): array => $this->item($recurring, $recurring->title(), "{$recurring->account->currency->value} {$recurring->amount} · {$recurring->account->name}"))
            ->all();
    }

    /**
     * Shape a deleted item for the trash page.
     *
     * @return array{id: string, title: string, detail: string, deleted_at: string}
     */
    private function item(Model $model, string $title, string $detail): array
    {
        return [
            'id' => (string) $model->getKey(),
            'title' => $title,
            'detail' => $detail,
            'deleted_at' => (string) $model->getAttribute('deleted_at')?->toIso8601String(),
        ];
    }
}
