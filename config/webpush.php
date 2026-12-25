<?php

use NotificationChannels\WebPush\PushSubscription;

return [

    /*
    |--------------------------------------------------------------------------
    | VAPID Keys
    |--------------------------------------------------------------------------
    |
    | The keys that prove to push services that a notification comes from this
    | app. Push stays off while they are empty. Never change them, since every
    | device would have to turn push on again. Make the two keys with:
    |
    |     OPENSSL_CONF=/dev/null php artisan webpush:vapid
    |
    | The subject tells push services who to contact. It is the site's address,
    | and "mailto:you@example.com" works too.
    |
    */

    'vapid' => [
        'subject' => env('VAPID_SUBJECT'),
        'public_key' => env('VAPID_PUBLIC_KEY'),
        'private_key' => env('VAPID_PRIVATE_KEY'),
        'pem_file' => env('VAPID_PEM_FILE'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Subscriptions
    |--------------------------------------------------------------------------
    |
    | The model and table that hold the devices with push turned on, kept in
    | the app's default database.
    |
    */

    'model' => PushSubscription::class,

    'table_name' => 'push_subscriptions',

    'database_connection' => env('DB_CONNECTION', 'sqlite'),

    /*
    |--------------------------------------------------------------------------
    | Delivery
    |--------------------------------------------------------------------------
    |
    | Options for the HTTP client that calls the push services. Redirects are
    | off, so a push service can't send the request anywhere else. Padding
    | hides how long each message is.
    |
    */

    'client_options' => ['allow_redirects' => false],

    'automatic_padding' => true,

];
