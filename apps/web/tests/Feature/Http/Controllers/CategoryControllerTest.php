<?php

use App\Models\Category;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->user = User::factory()->create();
});

test('index lists only the user\'s categories and filters by parent', function () {
    $food = Category::factory()->for($this->user)->create(['name' => 'Food']);
    $groceries = Category::factory()->childOf($food)->create(['name' => 'Groceries']);
    Category::factory()->for($this->user)->create(['name' => 'Travel']);
    Category::factory()->for(User::factory())->create(['name' => 'Someone else']);

    $this->actingAs($this->user)
        ->get(route('categories.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('categories/index')
            ->has('categories', 3)
            ->has('parents', 2));

    $this->actingAs($this->user)
        ->get(route('categories.index', ['category' => $food->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('categories', 1)
            ->where('categories.0.id', $groceries->id));
});

test('a category can be created under a parent', function () {
    $food = Category::factory()->for($this->user)->create();

    $this->actingAs($this->user)
        ->post(route('categories.store'), ['name' => 'Snacks', 'category_id' => $food->id])
        ->assertRedirect();

    expect($food->categories()->pluck('name')->all())->toBe(['Snacks']);
});

test('the parent must be the user\'s own top-level category', function (Closure $makeParent) {
    $parent = $makeParent($this->user);

    $this->actingAs($this->user)
        ->post(route('categories.store'), ['name' => 'Snacks', 'category_id' => $parent->id])
        ->assertSessionHasErrors('category_id');
})->with([
    'another user\'s category' => [fn (User $user) => Category::factory()->for(User::factory())->create()],
    'a subcategory' => [fn (User $user) => Category::factory()->childOf(Category::factory()->for($user)->create())->create()],
]);

test('a category with subcategories cannot be moved under another category', function () {
    $food = Category::factory()->for($this->user)->create();
    Category::factory()->childOf($food)->create();
    $travel = Category::factory()->for($this->user)->create();

    $this->actingAs($this->user)
        ->patch(route('categories.update', $food), ['name' => $food->name, 'category_id' => $travel->id])
        ->assertSessionHasErrors('category_id');
});

test('a category can be archived', function () {
    $category = Category::factory()->for($this->user)->create();

    $this->actingAs($this->user)
        ->patch(route('categories.update', $category), ['name' => $category->name, 'archived' => true])
        ->assertRedirect(route('categories.show', $category));

    expect($category->fresh()->archived_at)->not->toBeNull();
});

test('a category with subcategories cannot be deleted', function () {
    $food = Category::factory()->for($this->user)->create();
    Category::factory()->childOf($food)->create();

    $this->actingAs($this->user)
        ->delete(route('categories.destroy', $food))
        ->assertSessionHas('error');

    expect($food->fresh())->not->toBeNull();
});

test('a category can be deleted', function () {
    $category = Category::factory()->for($this->user)->create();

    $this->actingAs($this->user)
        ->delete(route('categories.destroy', $category))
        ->assertRedirect(route('categories.index'));

    expect($category->fresh())->toBeNull();
});

test('another user\'s category is not found', function () {
    $category = Category::factory()->for(User::factory())->create();

    $this->actingAs($this->user)->get(route('categories.show', $category))->assertNotFound();
    $this->actingAs($this->user)->get(route('categories.edit', $category))->assertNotFound();
    $this->actingAs($this->user)->patch(route('categories.update', $category), ['name' => 'X'])->assertNotFound();
    $this->actingAs($this->user)->delete(route('categories.destroy', $category))->assertNotFound();
});
