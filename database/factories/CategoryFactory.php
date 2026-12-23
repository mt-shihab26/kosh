<?php

namespace Database\Factories;

use App\Enums\Color;
use App\Enums\Icon;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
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
            'category_id' => null,
            'name' => $this->randomName(),
            'color' => fake()->optional()->randomElement(Color::cases()),
            'icon' => fake()->optional()->randomElement(Icon::cases()),
            'description' => fake()->optional()->sentence(),
            'archived_at' => null,
        ];
    }

    /**
     * Indicate that the category is a subcategory of the given parent.
     */
    public function childOf(Category $category): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => $category->user_id,
            'category_id' => $category->id,
        ]);
    }

    /**
     * Indicate that the category has been archived.
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes) => [
            'archived_at' => now(),
        ]);
    }

    /**
     * Get a realistic category name.
     */
    private function randomName(): string
    {
        return fake()->randomElement([
            'Tiffin', 'House Help', 'Drinking Water', 'Bike Servicing', 'Pet Care',
            'Gardening', 'Photography', 'Cricket', 'Online Courses', 'Mosque Fund',
            'Village Home', 'Office Snacks', 'Laundry', 'Newspaper', 'Tuition Income',
        ]);
    }
}
