<?php

namespace Database\Factories;

use App\Enums\Color;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Tag>
 */
class TagFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => fn () => User::inRandomOrder()->first()->id ?? User::factory(),
            'name' => fake()->unique()->randomElement(['trip', 'eid', 'wedding', 'office', 'reimbursable', 'gift', 'renovation', 'tax', 'shared', 'subscription', 'freelance', 'village']),
            'color' => fake()->optional()->randomElement(Color::cases()),
            'description' => fake()->optional()->sentence(),
        ];
    }
}
