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
                'Salary' => ['description' => 'Pay, bonuses and allowances from your job'],
                'Business' => ['description' => 'Earnings from your own business or freelance work'],
                'Returns' => ['description' => 'Interest, profit and dividends on your savings and investments'],
                'Other Income' => ['description' => 'Gifts, refunds and anything else you receive'],
            ],
        ],
        'Living' => [
            'description' => 'The essentials of everyday life',
            'categories' => [
                'Food' => ['description' => 'Groceries and bazaar shopping'],
                'Housing' => ['description' => 'Rent, service charge and home repairs'],
                'Utilities' => ['description' => 'Electricity, gas, water, internet and mobile bills'],
                'Transport' => ['description' => 'Fares, ride sharing, fuel and vehicle upkeep'],
                'Health' => ['description' => 'Medicine, doctors, tests and hospital costs'],
            ],
        ],
        'Lifestyle' => [
            'description' => 'Spending on yourself beyond the essentials',
            'categories' => [
                'Eating Out' => ['description' => 'Restaurants, food delivery and snacks'],
                'Shopping' => ['description' => 'Clothes, gadgets and things for your home'],
                'Personal Care' => ['description' => 'Toiletries, salon, grooming and fitness'],
                'Entertainment' => ['description' => 'Streaming, outings, games and hobbies'],
                'Travel' => ['description' => 'Trips, tours and holidays'],
            ],
        ],
        'Family' => [
            'description' => 'The people around you and what you give',
            'categories' => [
                'Education' => ['description' => 'School fees, tuition, courses and books'],
                'Family Support' => ['description' => 'Money sent to parents and relatives'],
                'Occasions' => ['description' => 'Eid, weddings, Qurbani, births and other events'],
                'Gifts' => ['description' => 'Presents and salami for others'],
                'Charity' => ['description' => 'Zakat, sadaqah and donations'],
            ],
        ],
        'Finance' => [
            'description' => 'Saving, borrowing and money obligations',
            'categories' => [
                'Savings' => ['description' => 'DPS, FDR and money put aside for emergencies'],
                'Investments' => ['description' => 'Sanchayapatra, stocks and other investments'],
                'Loans' => ['description' => 'EMIs, credit card bills and repaying debts'],
                'Insurance' => ['description' => 'Life, health and vehicle insurance premiums'],
                'Taxes & Fees' => ['description' => 'Income tax, bank charges and cash-out fees'],
            ],
        ],
    ],

];
