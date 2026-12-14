<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Categories
    |--------------------------------------------------------------------------
    |
    | These categories are created for every user when they sign up. Each key
    | is a top-level category and its value lists the subcategories that are
    | created under it.
    |
    */

    'defaults' => [
        'Food' => ['Groceries', 'Restaurants', 'Snacks'],
        'Transport' => ['Rickshaw', 'Bus', 'Ride Sharing', 'Fuel'],
        'Housing' => ['Rent', 'Maintenance'],
        'Utilities' => ['Electricity', 'Gas', 'Water', 'Internet', 'Mobile Recharge'],
        'Healthcare' => ['Medicine', 'Doctor'],
        'Education' => ['Tuition', 'Books'],
        'Shopping' => ['Clothing', 'Electronics'],
        'Entertainment' => [],
        'Travel' => [],
        'Gifts' => [],
        'Income' => ['Salary', 'Freelance', 'Business'],
    ],

];
