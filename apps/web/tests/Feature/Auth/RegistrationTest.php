<?php

use App\Models\User;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard.index', absolute: false));
});

test('new users get the default categories', function () {
    config()->set('categories.defaults', [
        'Food' => ['Groceries', 'Restaurants'],
        'Travel' => [],
    ]);

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::where('email', 'test@example.com')->firstOrFail();
    $food = $user->categories()->where('name', 'Food')->firstOrFail();

    expect($user->categories()->count())->toBe(4)
        ->and($food->category_id)->toBeNull()
        ->and($food->categories()->pluck('name')->sort()->values()->all())->toBe(['Groceries', 'Restaurants'])
        ->and($user->categories()->where('name', 'Travel')->value('category_id'))->toBeNull();
});
