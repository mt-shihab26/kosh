<?php

return [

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

    'defaults' => [
        'Food' => [
            'description' => 'Everything you eat and drink',
            'categories' => [
                'Groceries' => [
                    'description' => 'Bazaar, supermarket and daily food shopping',
                    'categories' => [
                        'Fresh Produce' => [
                            'description' => 'Food from the kacha bazaar',
                            'categories' => [
                                'Vegetables' => ['description' => 'Vegetables and leafy greens'],
                                'Fruits' => ['description' => 'Seasonal and imported fruits'],
                                'Fish' => ['description' => 'Fresh and dried fish'],
                                'Meat' => ['description' => 'Chicken, beef and mutton'],
                            ],
                        ],
                        'Staples' => [
                            'description' => 'Pantry basics bought in bulk',
                            'categories' => [
                                'Rice' => ['description' => 'Rice and other grains'],
                                'Lentils' => ['description' => 'Dal and pulses'],
                                'Oil & Spices' => ['description' => 'Cooking oil, salt and spices'],
                            ],
                        ],
                        'Dairy & Eggs' => ['description' => 'Milk, yogurt, butter and eggs'],
                    ],
                ],
                'Eating Out' => [
                    'description' => 'Meals you do not cook yourself',
                    'categories' => [
                        'Restaurants' => ['description' => 'Dining in at restaurants'],
                        'Food Delivery' => ['description' => 'Foodpanda and other delivery orders'],
                        'Street Food' => ['description' => 'Fuchka, chotpoti and roadside stalls'],
                    ],
                ],
                'Snacks' => ['description' => 'Tea, coffee and small bites'],
            ],
        ],
        'Transport' => [
            'description' => 'Getting around town and between cities',
            'categories' => [
                'Local' => [
                    'description' => 'Getting around within the city',
                    'categories' => [
                        'Rickshaw' => ['description' => 'Rickshaw fares'],
                        'CNG' => ['description' => 'CNG auto-rickshaw fares'],
                        'Bus' => ['description' => 'City bus fares'],
                        'Metro Rail' => ['description' => 'Metro rail tickets and card top-ups'],
                        'Ride Sharing' => [
                            'description' => 'App-based rides',
                            'categories' => [
                                'Car' => ['description' => 'Uber, Pathao and other car rides'],
                                'Bike' => ['description' => 'Pathao, Uber Moto and other bike rides'],
                            ],
                        ],
                    ],
                ],
                'Intercity' => [
                    'description' => 'Travelling between cities',
                    'categories' => [
                        'Bus' => ['description' => 'Intercity coach tickets'],
                        'Train' => ['description' => 'Railway tickets'],
                        'Launch' => ['description' => 'Launch and ferry tickets'],
                        'Flight' => ['description' => 'Domestic flights'],
                    ],
                ],
                'Own Vehicle' => [
                    'description' => 'Running your own car or motorbike',
                    'categories' => [
                        'Fuel' => ['description' => 'Petrol, octane and CNG refills'],
                        'Servicing' => ['description' => 'Repairs, parts and regular servicing'],
                        'Parking & Tolls' => ['description' => 'Parking fees and bridge tolls'],
                    ],
                ],
            ],
        ],
        'Housing' => [
            'description' => 'Costs of the place you live in',
            'categories' => [
                'Rent' => ['description' => 'Monthly house rent'],
                'Maintenance' => [
                    'description' => 'Keeping your home in shape',
                    'categories' => [
                        'Repairs' => ['description' => 'Plumbing, electrical and other fixes'],
                        'Service Charge' => ['description' => 'Building service and security charges'],
                        'Cleaning' => ['description' => 'Cleaning supplies and help'],
                    ],
                ],
                'Furniture' => ['description' => 'Furniture and home decor'],
            ],
        ],
        'Utilities' => [
            'description' => 'Recurring household bills',
            'categories' => [
                'Electricity' => ['description' => 'Electricity bills and prepaid meter recharges'],
                'Gas' => [
                    'description' => 'Cooking gas',
                    'categories' => [
                        'Line Gas' => ['description' => 'Monthly line gas bill'],
                        'LPG Cylinder' => ['description' => 'LPG cylinder refills'],
                    ],
                ],
                'Water' => ['description' => 'Water bills and drinking water'],
                'Internet' => ['description' => 'Home broadband and Wi-Fi'],
                'Mobile' => [
                    'description' => 'Your phone plans',
                    'categories' => [
                        'Talk Time' => ['description' => 'Airtime recharges'],
                        'Data Packs' => ['description' => 'Mobile internet packs'],
                    ],
                ],
            ],
        ],
        'Healthcare' => [
            'description' => 'Staying healthy and medical costs',
            'categories' => [
                'Medicine' => ['description' => 'Pharmacy and prescription costs'],
                'Doctor' => [
                    'description' => 'Seeing a doctor',
                    'categories' => [
                        'Consultation' => ['description' => 'Doctor visit fees'],
                        'Diagnostics' => ['description' => 'Lab tests, X-rays and scans'],
                        'Hospital' => ['description' => 'Admission and treatment costs'],
                    ],
                ],
                'Fitness' => ['description' => 'Gym and sports'],
            ],
        ],
        'Education' => [
            'description' => 'Learning for you or your family',
            'categories' => [
                'Tuition' => [
                    'description' => 'Fees for classes and teachers',
                    'categories' => [
                        'School & College' => ['description' => 'School and college fees'],
                        'Coaching' => ['description' => 'Coaching centres and private tutors'],
                        'Online Courses' => ['description' => 'Courses and subscriptions online'],
                    ],
                ],
                'Books & Supplies' => ['description' => 'Books, stationery and course material'],
            ],
        ],
        'Shopping' => [
            'description' => 'Things you buy for yourself and your home',
            'categories' => [
                'Clothing' => [
                    'description' => 'Clothes, shoes and accessories',
                    'categories' => [
                        'Clothes' => ['description' => 'Everyday and festive wear'],
                        'Shoes' => ['description' => 'Shoes and sandals'],
                        'Accessories' => ['description' => 'Bags, watches and jewellery'],
                    ],
                ],
                'Electronics' => ['description' => 'Phones, gadgets and appliances'],
                'Personal Care' => ['description' => 'Toiletries, salon and grooming'],
            ],
        ],
        'Entertainment' => [
            'description' => 'Movies, streaming, games and outings',
            'categories' => [
                'Subscriptions' => ['description' => 'Streaming and app subscriptions'],
                'Outings' => ['description' => 'Movies, events and days out'],
                'Hobbies' => ['description' => 'Games, sports and other hobbies'],
            ],
        ],
        'Travel' => [
            'description' => 'Trips, tours and holidays',
            'categories' => [
                'Accommodation' => ['description' => 'Hotels and resorts'],
                'Tours' => ['description' => 'Tour packages and sightseeing'],
            ],
        ],
        'Family & Social' => [
            'description' => 'Giving to others',
            'categories' => [
                'Gifts' => ['description' => 'Gifts for weddings, birthdays and Eid salami'],
                'Charity' => [
                    'description' => 'Donations and religious giving',
                    'categories' => [
                        'Zakat' => ['description' => 'Annual zakat'],
                        'Sadaqah' => ['description' => 'Voluntary charity'],
                        'Donations' => ['description' => 'Donations to causes and organisations'],
                    ],
                ],
                'Family Support' => ['description' => 'Money sent to family'],
            ],
        ],
        'Income' => [
            'description' => 'Money you earn',
            'categories' => [
                'Salary' => [
                    'description' => 'Pay from your job',
                    'categories' => [
                        'Basic Pay' => ['description' => 'Monthly salary'],
                        'Bonus' => ['description' => 'Festival and performance bonuses'],
                        'Overtime' => ['description' => 'Extra hours and allowances'],
                    ],
                ],
                'Freelance' => [
                    'description' => 'Payments from freelance work',
                    'categories' => [
                        'Marketplaces' => ['description' => 'Upwork, Fiverr and other platforms'],
                        'Direct Clients' => ['description' => 'Clients who pay you directly'],
                    ],
                ],
                'Business' => ['description' => 'Earnings from your own business'],
                'Investments' => [
                    'description' => 'Returns on money you have invested',
                    'categories' => [
                        'Savings Interest' => ['description' => 'Bank and FDR interest'],
                        'Sanchayapatra' => ['description' => 'Savings certificate profit'],
                        'Stocks' => ['description' => 'Dividends and capital gains'],
                    ],
                ],
            ],
        ],
    ],

];
