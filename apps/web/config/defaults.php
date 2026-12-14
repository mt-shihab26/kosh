<?php

use App\Enums\AccountType;

return [

    /*
    |--------------------------------------------------------------------------
    | Default Accounts
    |--------------------------------------------------------------------------
    |
    | These accounts are created for every user when they sign up. Each key
    | is an account name with its type and description.
    |
    */

    'accounts' => [
        'Wallet' => [
            'type' => AccountType::Cash,
            'description' => 'Cash you carry with you',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Default Categories
    |--------------------------------------------------------------------------
    |
    | These categories are created for every user when they sign up. Each key
    | is a category name with its description, and the optional "categories"
    | key holds its subcategories in the same shape, nested to any depth.
    |
    */

    'categories' => [
        'Income' => [
            'description' => 'Money coming in',
            'categories' => [
                'Salary' => [
                    'description' => 'Pay from your job',
                    'categories' => [
                        'Basic Pay' => ['description' => 'Your monthly salary'],
                        'Bonus' => ['description' => 'Festival and performance bonuses'],
                    ],
                ],
                'Business' => ['description' => 'Earnings from your own business or freelance work'],
                'Returns' => ['description' => 'Interest, profit and dividends on your savings and investments'],
                'Other Income' => ['description' => 'Gifts, refunds and anything else you receive'],
            ],
        ],
        'Living' => [
            'description' => 'The essentials of everyday life',
            'categories' => [
                'Food' => [
                    'description' => 'Food you buy to cook at home',
                    'categories' => [
                        'Groceries' => [
                            'description' => 'Bazaar and supermarket shopping',
                            'categories' => [
                                'Fish & Meat' => ['description' => 'Fish, chicken, beef and mutton'],
                                'Vegetables & Fruits' => ['description' => 'Fresh produce from the bazaar'],
                                'Staples' => ['description' => 'Rice, dal, oil and spices'],
                            ],
                        ],
                        'Dairy & Eggs' => ['description' => 'Milk, yogurt and eggs'],
                    ],
                ],
                'Housing' => [
                    'description' => 'The place you live in',
                    'categories' => [
                        'Rent' => ['description' => 'Monthly house rent'],
                        'Maintenance' => ['description' => 'Service charge, repairs and cleaning'],
                    ],
                ],
                'Utilities' => [
                    'description' => 'Recurring household bills',
                    'categories' => [
                        'Electricity' => ['description' => 'Bills and prepaid meter recharges'],
                        'Gas' => ['description' => 'Line gas bill and LPG cylinders'],
                        'Internet & Mobile' => [
                            'description' => 'Staying connected',
                            'categories' => [
                                'Broadband' => ['description' => 'Home internet'],
                                'Mobile Recharge' => ['description' => 'Talk time and data packs'],
                            ],
                        ],
                    ],
                ],
                'Transport' => [
                    'description' => 'Getting around',
                    'categories' => [
                        'Local' => [
                            'description' => 'Getting around the city',
                            'categories' => [
                                'Rickshaw & CNG' => ['description' => 'Rickshaw and auto-rickshaw fares'],
                                'Bus & Metro' => ['description' => 'Bus fares and metro rail'],
                                'Ride Sharing' => ['description' => 'Uber, Pathao and other app rides'],
                            ],
                        ],
                        'Intercity' => ['description' => 'Bus, train, launch and flight tickets'],
                        'Own Vehicle' => ['description' => 'Fuel, servicing, parking and tolls'],
                    ],
                ],
                'Health' => [
                    'description' => 'Medical costs',
                    'categories' => [
                        'Medicine' => ['description' => 'Pharmacy and prescriptions'],
                        'Doctor & Tests' => ['description' => 'Consultations, lab tests and scans'],
                        'Hospital' => ['description' => 'Admission and treatment'],
                    ],
                ],
            ],
        ],
        'Lifestyle' => [
            'description' => 'Spending on yourself beyond the essentials',
            'categories' => [
                'Eating Out' => [
                    'description' => 'Meals you do not cook yourself',
                    'categories' => [
                        'Restaurants' => ['description' => 'Dining in'],
                        'Food Delivery' => ['description' => 'Foodpanda and other delivery'],
                        'Snacks & Tea' => ['description' => 'Street food, tea and coffee'],
                    ],
                ],
                'Shopping' => [
                    'description' => 'Things you buy for yourself and your home',
                    'categories' => [
                        'Clothing' => ['description' => 'Clothes, shoes and accessories'],
                        'Electronics' => ['description' => 'Phones, gadgets and appliances'],
                        'Home' => ['description' => 'Furniture and household items'],
                    ],
                ],
                'Personal Care' => ['description' => 'Toiletries, salon, grooming and fitness'],
                'Entertainment' => [
                    'description' => 'Fun and leisure',
                    'categories' => [
                        'Subscriptions' => ['description' => 'Streaming and app subscriptions'],
                        'Outings' => ['description' => 'Movies, events and days out'],
                    ],
                ],
                'Travel' => ['description' => 'Trips, tours and holidays'],
            ],
        ],
        'Family' => [
            'description' => 'The people around you and what you give',
            'categories' => [
                'Education' => [
                    'description' => 'Learning for you or your children',
                    'categories' => [
                        'Tuition Fees' => ['description' => 'School, college and university fees'],
                        'Coaching' => ['description' => 'Coaching centres and private tutors'],
                        'Books & Supplies' => ['description' => 'Books, stationery and uniforms'],
                    ],
                ],
                'Family Support' => ['description' => 'Money sent to parents and relatives'],
                'Occasions' => [
                    'description' => 'Festivals and life events',
                    'categories' => [
                        'Eid' => ['description' => 'Eid shopping, salami and Qurbani'],
                        'Weddings' => ['description' => 'Weddings and related events'],
                    ],
                ],
                'Gifts' => ['description' => 'Presents for others'],
                'Charity' => [
                    'description' => 'Giving to those in need',
                    'categories' => [
                        'Zakat' => ['description' => 'Annual zakat'],
                        'Sadaqah & Donations' => ['description' => 'Voluntary charity and donations'],
                    ],
                ],
            ],
        ],
        'Finance' => [
            'description' => 'Saving, borrowing and money obligations',
            'categories' => [
                'Savings' => [
                    'description' => 'Money put aside',
                    'categories' => [
                        'DPS' => ['description' => 'Monthly deposit schemes'],
                        'Emergency Fund' => ['description' => 'Savings for unexpected costs'],
                    ],
                ],
                'Investments' => ['description' => 'FDR, sanchayapatra, stocks and other investments'],
                'Loans' => [
                    'description' => 'Repaying what you borrowed',
                    'categories' => [
                        'EMI' => ['description' => 'Instalments on loans and purchases'],
                        'Credit Card' => ['description' => 'Credit card bills'],
                    ],
                ],
                'Insurance' => ['description' => 'Life, health and vehicle insurance premiums'],
                'Taxes & Fees' => ['description' => 'Income tax, bank charges and cash-out fees'],
            ],
        ],
    ],

];
