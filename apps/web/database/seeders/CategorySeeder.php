<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Category::factory(8)->create()->each(function (Category $category): void {
            Category::factory(fake()->numberBetween(0, 3))->childOf($category)->create();
        });

        Category::factory(2)->archived()->create();
    }
}
