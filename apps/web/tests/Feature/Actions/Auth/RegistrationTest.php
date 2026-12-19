<?php

use App\Models\User;
use Laravel\Fortify\Features;

use function Pest\Laravel\assertAuthenticated;
use function Pest\Laravel\get;
use function Pest\Laravel\post;

beforeEach(function () {
    skipUnlessFortifyHas(Features::registration());
});

describe('register', function () {
    it('renders the registration screen', function () {
        $response = get(route('register'));

        $response->assertOk();
    });
});

describe('register.store', function () {
    it('registers new users', function () {
        $response = post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        assertAuthenticated();
        $response->assertRedirect(route('dashboard.index', absolute: false));
    });

    it('gives new users the default categories, nested to any depth', function () {
        config()->set('defaults.categories', [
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

        post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $user = User::where('email', 'test@example.com')->firstOrFail();
        $vegetables = $user->categories()->where('name', 'Vegetables')->firstOrFail();

        expect($user->categories()->count())->toBe(6)
            ->and($vegetables->description)->toBe('Greens')
            ->and(array_map(fn ($category) => $category->name, $vegetables->ancestors()))->toBe(['Fresh Produce', 'Groceries', 'Food'])
            ->and($user->categories()->whereNull('category_id')->orderBy('name')->pluck('description', 'name')->all())->toBe(['Food' => 'Everything you eat', 'Travel' => 'Trips']);
    });
});
