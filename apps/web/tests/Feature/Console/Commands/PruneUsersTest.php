<?php

use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\ExchangeRate;
use App\Models\File;
use App\Models\RecurringTransaction;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use App\Models\User;
use App\Notifications\BudgetExceededNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\artisan;
use function Pest\Laravel\assertDatabaseCount;
use function Pest\Laravel\assertModelExists;
use function Pest\Laravel\assertSoftDeleted;

/**
 * Give the user a row in every table that holds their data, some of them deleted.
 */
function giveUserData(User $user): void
{
    $account = Account::factory()->for($user)->create();
    $otherAccount = Account::factory()->for($user)->create();
    $parent = Category::factory()->for($user)->create();
    $category = Category::factory()->for($user)->create(['category_id' => $parent->id]);
    $tag = Tag::factory()->for($user)->create();

    $transaction = Transaction::factory()->for($user)->forAccount($account)->create(['category_id' => $category->id]);
    $transaction->tags()->attach($tag);
    TransactionSplit::factory()->for($transaction)->create(['category_id' => $category->id]);
    $outgoing = Transaction::factory()->for($user)->forAccount($account)->transfer()->create();
    Transaction::factory()->for($user)->forAccount($otherAccount)->transfer($outgoing)->create();
    Transaction::factory()->for($user)->forAccount($account)->create(['category_id' => $category->id])->delete();

    RecurringTransaction::factory()->for($user)->create(['account_id' => $account->id, 'category_id' => $category->id]);
    Budget::factory()->for($user)->forCategory($category)->create();
    ExchangeRate::factory()->for($user)->create();
    File::factory()->create(['fileable_type' => Transaction::class, 'fileable_id' => $transaction->id]);
    Storage::disk(File::DISK)->put("files/{$user->id}/attachments/receipt.pdf", 'pdf');

    $user->passkeys()->create(['name' => 'Phone', 'credential_id' => fake()->uuid(), 'credential' => []]);
    DB::table('notifications')->insert(['id' => fake()->uuid(), 'type' => BudgetExceededNotification::class, 'notifiable_type' => User::class, 'notifiable_id' => $user->id, 'data' => '{}']);
    DB::table('sessions')->insert(['id' => fake()->uuid(), 'user_id' => $user->id, 'payload' => '', 'last_activity' => now()->timestamp]);
    DB::table('password_reset_tokens')->insert(['email' => $user->email, 'token' => 'token', 'created_at' => now()]);
}

describe('users:prune', function () {
    beforeEach(function () {
        Storage::fake(File::DISK);
    });

    it('deletes a user deleted over 90 days ago, with every row they own and their files', function () {
        $user = User::factory()->create();
        giveUserData($user);
        $user->delete();
        $this->travel(91)->days();

        artisan('users:prune')->assertSuccessful();

        expect(User::withTrashed()->find($user->id))->toBeNull();

        foreach (['accounts', 'categories', 'tags', 'transactions', 'tag_transaction', 'transaction_splits', 'recurring_transactions', 'budgets', 'exchange_rates', 'files', 'passkeys', 'notifications', 'sessions', 'password_reset_tokens'] as $table) {
            assertDatabaseCount($table, 0);
        }

        Storage::disk(File::DISK)->assertMissing("files/{$user->id}/attachments/receipt.pdf");
    });

    it('keeps a user deleted 90 days ago or less, and their data', function () {
        $user = User::factory()->create();
        giveUserData($user);
        $user->delete();
        $this->travel(89)->days();

        artisan('users:prune')->assertSuccessful();

        assertSoftDeleted($user);
        assertDatabaseCount('transactions', 4);
        Storage::disk(File::DISK)->assertExists("files/{$user->id}/attachments/receipt.pdf");
    });

    it('keeps other users and their data', function () {
        $deleted = User::factory()->create();
        $deleted->delete();
        $other = User::factory()->create();
        $account = Account::factory()->for($other)->create();
        $this->travel(91)->days();

        artisan('users:prune')->assertSuccessful();

        assertModelExists($other);
        assertModelExists($account);
    });
});
