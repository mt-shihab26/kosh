<?php

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Icon;

return [

    /*
    |--------------------------------------------------------------------------
    | Default Accounts
    |--------------------------------------------------------------------------
    |
    | These accounts are created for every user when they sign up. Each key
    | is an account name with its type, color, icon and description.
    |
    */

    'accounts' => [
        'Wallet' => [
            'type' => AccountType::Cash,
            'color' => Color::Emerald,
            'icon' => Icon::Wallet,
            'description' => 'Cash you carry with you',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Default Categories
    |--------------------------------------------------------------------------
    |
    | These categories are created for every user when they sign up. Each key
    | is a category name with its optional color and icon, its description
    | and the optional "categories" key, which holds its subcategories in the
    | same shape, nested to any depth. A subcategory with no color uses the
    | nearest parent's color.
    |
    */

    'categories' => [
        'Income' => [
            'color' => Color::Green,
            'icon' => Icon::Salary,
            'description' => 'Money coming in',
            'categories' => [
                'Salary' => [
                    'icon' => Icon::Salary,
                    'description' => 'Pay from your job',
                    'categories' => [
                        'Basic Pay' => ['icon' => Icon::Salary, 'description' => 'Your monthly salary'],
                        'Bonus' => ['icon' => Icon::Gift, 'description' => 'Festival and performance bonuses'],
                    ],
                ],
                'Business' => ['icon' => Icon::Business, 'description' => 'Earnings from your own business or freelance work'],
                'Returns' => ['icon' => Icon::Investment, 'description' => 'Interest, profit and dividends on your savings and investments'],
                'Other Income' => ['icon' => Icon::Gift, 'description' => 'Gifts, refunds and anything else you receive'],
            ],
        ],
        'Living' => [
            'color' => Color::Blue,
            'icon' => Icon::Home,
            'description' => 'The essentials of everyday life',
            'categories' => [
                'Food' => [
                    'icon' => Icon::Groceries,
                    'description' => 'Food you buy to cook at home',
                    'categories' => [
                        'Groceries' => [
                            'icon' => Icon::Groceries,
                            'description' => 'Bazaar and supermarket shopping',
                            'categories' => [
                                'Fish & Meat' => ['icon' => Icon::Groceries, 'description' => 'Fish, chicken, beef and mutton'],
                                'Vegetables & Fruits' => ['icon' => Icon::Groceries, 'description' => 'Fresh produce from the bazaar'],
                                'Staples' => ['icon' => Icon::Groceries, 'description' => 'Rice, dal, oil and spices'],
                            ],
                        ],
                        'Dairy & Eggs' => ['icon' => Icon::Groceries, 'description' => 'Milk, yogurt and eggs'],
                    ],
                ],
                'Housing' => [
                    'icon' => Icon::Home,
                    'description' => 'The place you live in',
                    'categories' => [
                        'Rent' => ['icon' => Icon::Rent, 'description' => 'Monthly house rent'],
                        'Maintenance' => ['icon' => Icon::Repairs, 'description' => 'Service charge, repairs and cleaning'],
                    ],
                ],
                'Utilities' => [
                    'icon' => Icon::Bills,
                    'description' => 'Recurring household bills',
                    'categories' => [
                        'Electricity' => ['icon' => Icon::Electricity, 'description' => 'Bills and prepaid meter recharges'],
                        'Gas' => ['icon' => Icon::Gas, 'description' => 'Line gas bill and LPG cylinders'],
                        'Internet & Mobile' => [
                            'icon' => Icon::Internet,
                            'description' => 'Staying connected',
                            'categories' => [
                                'Broadband' => ['icon' => Icon::Internet, 'description' => 'Home internet'],
                                'Mobile Recharge' => ['icon' => Icon::Phone, 'description' => 'Talk time and data packs'],
                            ],
                        ],
                    ],
                ],
                'Transport' => [
                    'icon' => Icon::Transport,
                    'description' => 'Getting around',
                    'categories' => [
                        'Local' => [
                            'icon' => Icon::Taxi,
                            'description' => 'Getting around the city',
                            'categories' => [
                                'Rickshaw & CNG' => ['icon' => Icon::Taxi, 'description' => 'Rickshaw and auto-rickshaw fares'],
                                'Bus & Metro' => ['icon' => Icon::Transport, 'description' => 'Bus fares and metro rail'],
                                'Ride Sharing' => ['icon' => Icon::Taxi, 'description' => 'Uber, Pathao and other app rides'],
                            ],
                        ],
                        'Intercity' => ['icon' => Icon::Train, 'description' => 'Bus, train, launch and flight tickets'],
                        'Own Vehicle' => ['icon' => Icon::Fuel, 'description' => 'Fuel, servicing, parking and tolls'],
                    ],
                ],
                'Health' => [
                    'icon' => Icon::Health,
                    'description' => 'Medical costs',
                    'categories' => [
                        'Medicine' => ['icon' => Icon::Medicine, 'description' => 'Pharmacy and prescriptions'],
                        'Doctor & Tests' => ['icon' => Icon::Health, 'description' => 'Consultations, lab tests and scans'],
                        'Hospital' => ['icon' => Icon::Hospital, 'description' => 'Admission and treatment'],
                    ],
                ],
            ],
        ],
        'Lifestyle' => [
            'color' => Color::Violet,
            'icon' => Icon::Shopping,
            'description' => 'Spending on yourself beyond the essentials',
            'categories' => [
                'Eating Out' => [
                    'icon' => Icon::Food,
                    'description' => 'Meals you do not cook yourself',
                    'categories' => [
                        'Restaurants' => ['icon' => Icon::Food, 'description' => 'Dining in'],
                        'Food Delivery' => ['icon' => Icon::Motorbike, 'description' => 'Foodpanda and other delivery'],
                        'Snacks & Tea' => ['icon' => Icon::Coffee, 'description' => 'Street food, tea and coffee'],
                    ],
                ],
                'Shopping' => [
                    'icon' => Icon::Shopping,
                    'description' => 'Things you buy for yourself and your home',
                    'categories' => [
                        'Clothing' => ['icon' => Icon::Clothing, 'description' => 'Clothes, shoes and accessories'],
                        'Electronics' => ['icon' => Icon::Electronics, 'description' => 'Phones, gadgets and appliances'],
                        'Home' => ['icon' => Icon::Home, 'description' => 'Furniture and household items'],
                    ],
                ],
                'Personal Care' => ['icon' => Icon::Beauty, 'description' => 'Toiletries, salon, grooming and fitness'],
                'Entertainment' => [
                    'icon' => Icon::Entertainment,
                    'description' => 'Fun and leisure',
                    'categories' => [
                        'Subscriptions' => ['icon' => Icon::Subscription, 'description' => 'Streaming and app subscriptions'],
                        'Outings' => ['icon' => Icon::Entertainment, 'description' => 'Movies, events and days out'],
                    ],
                ],
                'Travel' => ['icon' => Icon::Travel, 'description' => 'Trips, tours and holidays'],
            ],
        ],
        'Family' => [
            'color' => Color::Pink,
            'icon' => Icon::Family,
            'description' => 'The people around you and what you give',
            'categories' => [
                'Education' => [
                    'icon' => Icon::Education,
                    'description' => 'Learning for you or your children',
                    'categories' => [
                        'Tuition Fees' => ['icon' => Icon::Education, 'description' => 'School, college and university fees'],
                        'Coaching' => ['icon' => Icon::Education, 'description' => 'Coaching centres and private tutors'],
                        'Books & Supplies' => ['icon' => Icon::Books, 'description' => 'Books, stationery and uniforms'],
                    ],
                ],
                'Family Support' => ['icon' => Icon::Family, 'description' => 'Money sent to parents and relatives'],
                'Occasions' => [
                    'icon' => Icon::Celebration,
                    'description' => 'Festivals and life events',
                    'categories' => [
                        'Eid' => ['icon' => Icon::Celebration, 'description' => 'Eid shopping, salami and Qurbani'],
                        'Weddings' => ['icon' => Icon::Celebration, 'description' => 'Weddings and related events'],
                    ],
                ],
                'Gifts' => ['icon' => Icon::Gift, 'description' => 'Presents for others'],
                'Charity' => [
                    'icon' => Icon::Charity,
                    'description' => 'Giving to those in need',
                    'categories' => [
                        'Zakat' => ['icon' => Icon::Charity, 'description' => 'Annual zakat'],
                        'Sadaqah & Donations' => ['icon' => Icon::Charity, 'description' => 'Voluntary charity and donations'],
                    ],
                ],
            ],
        ],
        'Finance' => [
            'color' => Color::Amber,
            'icon' => Icon::Savings,
            'description' => 'Saving, borrowing and money obligations',
            'categories' => [
                'Savings' => [
                    'icon' => Icon::Savings,
                    'description' => 'Money put aside',
                    'categories' => [
                        'DPS' => ['icon' => Icon::Savings, 'description' => 'Monthly deposit schemes'],
                        'Emergency Fund' => ['icon' => Icon::Savings, 'description' => 'Savings for unexpected costs'],
                    ],
                ],
                'Investments' => ['icon' => Icon::Investment, 'description' => 'FDR, sanchayapatra, stocks and other investments'],
                'Loans' => [
                    'icon' => Icon::Loan,
                    'description' => 'Repaying what you borrowed',
                    'categories' => [
                        'EMI' => ['icon' => Icon::Loan, 'description' => 'Instalments on loans and purchases'],
                        'Credit Card' => ['icon' => Icon::Card, 'description' => 'Credit card bills'],
                    ],
                ],
                'Insurance' => ['icon' => Icon::Insurance, 'description' => 'Life, health and vehicle insurance premiums'],
                'Taxes & Fees' => ['icon' => Icon::Taxes, 'description' => 'Income tax, bank charges and cash-out fees'],
            ],
        ],
    ],

];
