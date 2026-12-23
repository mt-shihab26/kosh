<?php

namespace Database\Factories;

use App\Enums\BudgetPeriod;
use App\Enums\Currency;
use App\Models\Budget;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Budget>
 */
class BudgetFactory extends Factory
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
            'category_id' => fn (array $attributes) => Category::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Category::factory()->state(['user_id' => $attributes['user_id']]),
            'amount' => (string) fake()->randomFloat(2, 1000, 30000),
            'period' => BudgetPeriod::Monthly,
            'currency' => Currency::Bdt,
            'starts_on' => now()->startOfMonth()->toDateString(),
            'archived_at' => null,
        ];
    }

    /**
     * Indicate that the budget limits spending in the given category, for its owner.
     */
    public function forCategory(Category $category): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => $category->user_id,
            'category_id' => $category->id,
        ]);
    }

    /**
     * Indicate that the budget resets every week.
     */
    public function weekly(): static
    {
        return $this->state(fn (array $attributes) => [
            'period' => BudgetPeriod::Weekly,
            'starts_on' => now()->startOfWeek()->toDateString(),
        ]);
    }

    /**
     * Indicate that the budget resets every year.
     */
    public function yearly(): static
    {
        return $this->state(fn (array $attributes) => [
            'period' => BudgetPeriod::Yearly,
            'starts_on' => now()->startOfYear()->toDateString(),
        ]);
    }

    /**
     * Indicate that the budget is archived, so it is no longer tracked.
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes) => [
            'archived_at' => now(),
        ]);
    }
}
