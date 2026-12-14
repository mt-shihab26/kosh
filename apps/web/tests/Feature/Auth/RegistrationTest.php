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

test('new users get the default categories, nested to any depth', function () {
    config()->set('categories.defaults', [
        'Food' => [
            'description' => 'Everything you eat',
            'categories' => [
                'Groceries' => [
                    'description' => 'Daily shopping',
                    'categories' => [
                        'Fresh Produce' => [
                            'description' => 'From the bazaar',
                            'categories' => [
                                'Vegetables' => ['description' => 'Greens'],
                            ],
                        ],
                    ],
                ],
                'Restaurants' => ['description' => 'Eating out'],
            ],
        ],
        'Travel' => ['description' => 'Trips'],
    ]);

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::where('email', 'test@example.com')->firstOrFail();
    $vegetables = $user->categories()->where('name', 'Vegetables')->firstOrFail();

    expect($user->categories()->count())->toBe(6)
        ->and($vegetables->description)->toBe('Greens')
        ->and(array_map(fn ($category) => $category->name, $vegetables->ancestors()))->toBe(['Food', 'Groceries', 'Fresh Produce'])
        ->and($user->categories()->whereNull('category_id')->orderBy('name')->pluck('description', 'name')->all())->toBe(['Food' => 'Everything you eat', 'Travel' => 'Trips']);
});
