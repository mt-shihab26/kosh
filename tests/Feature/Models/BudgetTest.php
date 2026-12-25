<?php

use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use App\Notifications\Budgets\BudgetExceededNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;

use function Pest\Laravel\travelTo;

function spend(Category $category, string $amount, string $occurredAt): void
{
    $account = Account::factory()->for($category->user)->cash()->create();

    Transaction::factory()->forAccount($account)->expense()->create([
        'category_id' => $category->id,
        'amount' => $amount,
        'occurred_at' => $occurredAt,
    ]);
}

it('alerts once at 80% and once more at 100% in the same period', function () {
    travelTo('2026-12-20 12:00:00');
    Notification::fake();
    $category = Category::factory()->create();
    Budget::factory()->forCategory($category)->create(['amount' => '1000.00']);

    spend($category, '800.00', '2026-12-05 10:00:00');
    Budget::notifyIfCrossed($category->user, Carbon::today());
    Budget::notifyIfCrossed($category->user, Carbon::today());
    spend($category, '250.00', '2026-12-10 10:00:00');
    Budget::notifyIfCrossed($category->user, Carbon::today());
    Budget::notifyIfCrossed($category->user, Carbon::today());

    Notification::assertSentToTimes($category->user, BudgetExceededNotification::class, 2);
    Notification::assertSentTo($category->user, BudgetExceededNotification::class, fn (BudgetExceededNotification $notification) => $notification->progress['percent'] === 80);
    Notification::assertSentTo($category->user, BudgetExceededNotification::class, fn (BudgetExceededNotification $notification) => $notification->progress['percent'] === 105);
});

it('does not alert below 80%', function () {
    travelTo('2026-12-20 12:00:00');
    Notification::fake();
    $category = Category::factory()->create();
    Budget::factory()->forCategory($category)->create(['amount' => '1000.00']);
    spend($category, '799.99', '2026-12-05 10:00:00');

    Budget::notifyIfCrossed($category->user, Carbon::today());

    Notification::assertNothingSent();
});

it('alerts again in the next period', function () {
    travelTo('2026-12-20 12:00:00');
    Notification::fake();
    $category = Category::factory()->create();
    Budget::factory()->forCategory($category)->create(['amount' => '1000.00']);
    spend($category, '900.00', '2026-12-05 10:00:00');
    Budget::notifyIfCrossed($category->user, Carbon::today());

    travelTo('2027-01-20 12:00:00');
    spend($category, '900.00', '2027-01-05 10:00:00');
    Budget::notifyIfCrossed($category->user, Carbon::today());

    Notification::assertSentToTimes($category->user, BudgetExceededNotification::class, 2);
});

it('does not alert for an archived budget', function () {
    travelTo('2026-12-20 12:00:00');
    Notification::fake();
    $category = Category::factory()->create();
    Budget::factory()->forCategory($category)->archived()->create(['amount' => '1000.00']);
    spend($category, '1200.00', '2026-12-05 10:00:00');

    Budget::notifyIfCrossed($category->user, Carbon::today());

    Notification::assertNothingSent();
});
