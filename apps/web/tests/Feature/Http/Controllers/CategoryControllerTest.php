<?php

use App\Models\Category;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->user = User::factory()->create();
});

test('index lists only the user\'s top-level categories', function () {
    $food = Category::factory()->for($this->user)->create(['name' => 'Food']);
    Category::factory()->childOf($food)->create(['name' => 'Groceries']);
    $travel = Category::factory()->for($this->user)->create(['name' => 'Travel']);
    Category::factory()->for(User::factory())->create(['name' => 'Someone else']);

    $this->actingAs($this->user)
        ->get(route('categories.index', ['sort' => 'name_asc']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('categories/index')
            ->has('categories', 2)
            ->where('categories.0.id', $food->id)
            ->where('categories.1.id', $travel->id)
            ->missing('parents'));
});

test('a category can be created under a subcategory', function () {
    $food = Category::factory()->for($this->user)->create();
    $groceries = Category::factory()->childOf($food)->create();

    $this->actingAs($this->user)
        ->post(route('categories.store'), ['name' => 'Vegetables', 'category_id' => $groceries->id])
        ->assertRedirect();

    expect($groceries->categories()->pluck('name')->all())->toBe(['Vegetables']);
});

test('the parent must be the user\'s own category', function () {
    $others = Category::factory()->for(User::factory())->create();

    $this->actingAs($this->user)
        ->post(route('categories.store'), ['name' => 'Snacks', 'category_id' => $others->id])
        ->assertSessionHasErrors('category_id');
});

test('a category cannot be moved under itself or anything nested under it', function () {
    $food = Category::factory()->for($this->user)->create();
    $groceries = Category::factory()->childOf($food)->create();
    $vegetables = Category::factory()->childOf($groceries)->create();

    foreach ([$food, $groceries, $vegetables] as $parent) {
        $this->actingAs($this->user)
            ->patch(route('categories.update', $food), ['name' => $food->name, 'category_id' => $parent->id])
            ->assertSessionHasErrors('category_id');
    }

    expect($food->fresh()->category_id)->toBeNull();
});

test('the edit form leaves the category and its descendants out of the parent options', function () {
    $food = Category::factory()->for($this->user)->create(['name' => 'Food']);
    $groceries = Category::factory()->childOf($food)->create(['name' => 'Groceries']);
    Category::factory()->childOf($groceries)->create(['name' => 'Vegetables']);
    $travel = Category::factory()->for($this->user)->create(['name' => 'Travel']);

    $this->actingAs($this->user)
        ->get(route('categories.edit', $groceries))
        ->assertInertia(fn (Assert $page) => $page
            ->where('ancestors', [['id' => $food->id, 'name' => 'Food']])
            ->where('parents', [
                ['id' => $food->id, 'name' => 'Food', 'category_id' => null],
                ['id' => $travel->id, 'name' => 'Travel', 'category_id' => null],
            ]));
});

test('index hides archived categories unless every status is requested', function () {
    $active = Category::factory()->for($this->user)->create();
    $archived = Category::factory()->for($this->user)->create(['archived_at' => now()]);

    $this->actingAs($this->user)
        ->get(route('categories.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.status', 'active')
            ->has('categories', 1)
            ->where('categories.0.id', $active->id));

    $this->actingAs($this->user)
        ->get(route('categories.index', ['status' => 'all']))
        ->assertInertia(fn (Assert $page) => $page->has('categories', 2));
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

test('the create form preselects the parent only when it is the user\'s category', function () {
    $food = Category::factory()->for($this->user)->create();
    $groceries = Category::factory()->childOf($food)->create();
    $others = Category::factory()->for(User::factory())->create();

    $this->actingAs($this->user)
        ->get(route('categories.create', ['category' => $food->id]))
        ->assertInertia(fn (Assert $page) => $page->where('parentId', $food->id));

    $this->actingAs($this->user)
        ->get(route('categories.create', ['category' => $groceries->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('parentId', $groceries->id)
            ->where('ancestors', [
                ['id' => $food->id, 'name' => $food->name],
                ['id' => $groceries->id, 'name' => $groceries->name],
            ]));

    $this->actingAs($this->user)
        ->get(route('categories.create', ['category' => $others->id]))
        ->assertInertia(fn (Assert $page) => $page->where('parentId', null)->where('ancestors', []));
});
