<?php

namespace Database\Seeders;

use App\Enums\Color;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Give every user a few colored tags and put one or two of them on about one in seven of
     * their income and expense transactions.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            fake()->unique(true);

            $tags = Tag::factory(6)->for($user)->create([
                'color' => fn (): Color => fake()->randomElement(Color::cases()),
            ]);

            $user->transactions()
                ->whereNull('transaction_id')
                ->pluck('id')
                ->filter(fn (): bool => fake()->boolean(15))
                ->each(fn (string $transactionId) => $tags->random(fake()->numberBetween(1, 2))->each(
                    fn (Tag $tag) => $tag->transactions()->attach($transactionId),
                ));
        });
    }
}
