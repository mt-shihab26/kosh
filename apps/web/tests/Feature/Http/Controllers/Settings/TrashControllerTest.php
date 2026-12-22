<?php

use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\File;
use App\Models\RecurringTransaction;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertModelExists;
use function Pest\Laravel\assertModelMissing;
use function Pest\Laravel\assertNotSoftDeleted;
use function Pest\Laravel\assertSoftDeleted;

describe('transactions.destroy', function () {
    it('moves a transfer to the trash with both sides, and offers to undo it', function () {
        $from = Account::factory()->cash()->create();
        $to = Account::factory()->cash()->for($from->user)->create();
        $outgoing = Transaction::factory()->for($from->user)->forAccount($from)->transfer()->create();
        $incoming = Transaction::factory()->for($from->user)->forAccount($to)->transfer($outgoing)->create();

        $response = actingAs($from->user)->delete(route('transactions.destroy', $incoming));

        $response->assertSessionHas('undo', route('trash.restore', ['transactions', $outgoing->id]));
        assertSoftDeleted($outgoing);
        assertSoftDeleted($incoming);
    });

    it('keeps the attachments of a deleted transaction', function () {
        Storage::fake(File::DISK);
        $transaction = Transaction::factory()->create();
        $file = File::factory()->create(['fileable_type' => Transaction::class, 'fileable_id' => $transaction->id]);
        Storage::disk(File::DISK)->put($file->path, 'pdf');

        actingAs($transaction->user)->delete(route('transactions.destroy', $transaction));

        assertModelExists($file);
        Storage::disk(File::DISK)->assertExists($file->path);
    });
});

describe('trash.restore', function () {
    it('brings back both sides of a transfer', function () {
        $from = Account::factory()->cash()->create();
        $to = Account::factory()->cash()->for($from->user)->create();
        $outgoing = Transaction::factory()->for($from->user)->forAccount($from)->transfer()->create();
        $incoming = Transaction::factory()->for($from->user)->forAccount($to)->transfer($outgoing)->create();
        $outgoing->delete();

        actingAs($from->user)->post(route('trash.restore', ['transactions', $outgoing->id]))
            ->assertSessionHas('success', 'Restored.');

        assertNotSoftDeleted($outgoing);
        assertNotSoftDeleted($incoming);
    });

    it('brings back the recurring transactions deleted with an account, but not ones deleted before', function () {
        $account = Account::factory()->cash()->create();
        $earlier = RecurringTransaction::factory()->for($account->user)->create(['account_id' => $account->id]);
        $earlier->delete();
        $this->travel(1)->minutes();
        $withAccount = RecurringTransaction::factory()->for($account->user)->create(['account_id' => $account->id]);

        actingAs($account->user)->delete(route('accounts.destroy', $account));
        assertSoftDeleted($withAccount);

        actingAs($account->user)->post(route('trash.restore', ['accounts', $account->id]));

        assertNotSoftDeleted($account);
        assertNotSoftDeleted($withAccount);
        assertSoftDeleted($earlier);
    });

    it('brings back the budgets deleted with a category', function () {
        $category = Category::factory()->create();
        $budget = Budget::factory()->for($category->user)->forCategory($category)->create();

        actingAs($category->user)->delete(route('categories.destroy', $category));
        assertSoftDeleted($budget);

        actingAs($category->user)->post(route('trash.restore', ['categories', $category->id]));

        assertNotSoftDeleted($budget);
    });

    it('asks to restore the account first when it is still deleted', function () {
        $account = Account::factory()->cash()->create(['name' => 'Wallet']);
        $transaction = Transaction::factory()->for($account->user)->forAccount($account)->create();
        $transaction->delete();
        $account->delete();

        actingAs($account->user)->post(route('trash.restore', ['transactions', $transaction->id]))
            ->assertSessionHas('error', 'Restore the account "Wallet" first.');

        assertSoftDeleted($transaction);
    });

    it('refuses a tag whose name was taken since', function () {
        $tag = Tag::factory()->create(['name' => 'Trip']);
        $tag->delete();
        Tag::factory()->for($tag->user)->create(['name' => 'trip']);

        actingAs($tag->user)->post(route('trash.restore', ['tags', $tag->id]))
            ->assertSessionHas('error', 'You already have a tag named "Trip".');

        assertSoftDeleted($tag);
    });

    it('returns 404 for another user\'s item and for an unknown kind', function () {
        $tag = Tag::factory()->create();
        $tag->delete();

        actingAs(User::factory()->create())->post(route('trash.restore', ['tags', $tag->id]))->assertNotFound();
        actingAs($tag->user)->post(route('trash.restore', ['users', $tag->user->id]))->assertNotFound();
    });
});

describe('trash.destroy', function () {
    it('deletes a transaction forever, with its attachments', function () {
        Storage::fake(File::DISK);
        $transaction = Transaction::factory()->create();
        $file = File::factory()->create(['fileable_type' => Transaction::class, 'fileable_id' => $transaction->id]);
        Storage::disk(File::DISK)->put($file->path, 'pdf');
        $transaction->delete();

        actingAs($transaction->user)->delete(route('trash.destroy', ['transactions', $transaction->id]))
            ->assertRedirect(route('trash.index'));

        assertModelMissing($transaction);
        assertModelMissing($file);
        Storage::disk(File::DISK)->assertMissing($file->path);
    });

    it('deletes an account forever, with its deleted transactions', function () {
        $account = Account::factory()->cash()->create();
        $transaction = Transaction::factory()->for($account->user)->forAccount($account)->create();
        $transaction->delete();
        $account->delete();

        actingAs($account->user)->delete(route('trash.destroy', ['accounts', $account->id]));

        assertModelMissing($account);
        assertModelMissing($transaction);
    });

    it('only deletes items that are in the trash', function () {
        $tag = Tag::factory()->create();

        actingAs($tag->user)->delete(route('trash.destroy', ['tags', $tag->id]))->assertNotFound();

        assertModelExists($tag);
    });
});

describe('trash.index', function () {
    it('lists the deleted side a transfer was entered on, not the other side', function () {
        $from = Account::factory()->cash()->create();
        $to = Account::factory()->cash()->for($from->user)->create();
        $outgoing = Transaction::factory()->for($from->user)->forAccount($from)->transfer()->create();
        Transaction::factory()->for($from->user)->forAccount($to)->transfer($outgoing)->create();
        $outgoing->delete();

        actingAs($from->user)->get(route('trash.index'))
            ->assertInertia(fn ($page) => $page
                ->component('settings/trash/index')
                ->where('groups.0.kind', 'transactions')
                ->has('groups.0.items', 1)
                ->where('groups.0.items.0.id', $outgoing->id));
    });
});
