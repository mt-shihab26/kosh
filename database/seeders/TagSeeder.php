<?php

namespace Database\Seeders;

use App\Enums\Color;
use App\Models\Tag;
use App\Models\Transaction;
use App\Models\User;
use Closure;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Each tag goes on the transactions it describes, found by their category or description.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $this->tag($user, 'eid', Color::Emerald, 'Everything spent for the two Eids', fn (Builder $query) => $query
                ->where('description', 'like', '%Eid%')
                ->orWhereRelation('category', 'name', 'Eid'));

            $this->tag($user, 'trip', Color::Sky, 'Days away from Dhaka', fn (Builder $query) => $query
                ->where('description', 'like', "%Cox's Bazar%"));

            $this->tag($user, 'office', Color::Indigo, 'Lunches and rides on working days', fn (Builder $query) => $query
                ->where('description', 'like', '%office%'));

            $this->tag($user, 'wedding', Color::Pink, 'Weddings of friends and relatives', fn (Builder $query) => $query
                ->whereRelation('category', 'name', 'Weddings'));

            $this->tag($user, 'freelance', Color::Orange, 'Work for clients abroad', fn (Builder $query) => $query
                ->whereRelation('category', 'name', 'Business'));

            $this->tag($user, 'subscription', Color::Violet, 'Paid every month or year', fn (Builder $query) => $query
                ->whereRelation('category', 'name', 'Subscriptions'));
        });
    }

    /**
     * Create a tag and put it on the user's transactions that match, except transfers.
     *
     * @param  Closure(Builder<Transaction>): mixed  $matches
     */
    private function tag(User $user, string $name, Color $color, string $description, Closure $matches): void
    {
        $transactionIds = $user->transactions()
            ->whereNull('transaction_id')
            ->where($matches)
            ->pluck('id');

        Tag::factory()
            ->for($user)
            ->create(['name' => $name, 'color' => $color, 'description' => $description])
            ->transactions()
            ->attach($transactionIds);
    }
}
