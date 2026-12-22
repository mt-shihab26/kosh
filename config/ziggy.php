<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Excluded Routes
    |--------------------------------------------------------------------------
    |
    | Routes left out of the route list that @routes prints into every page.
    | These are internal routes the frontend never calls, so there is no
    | reason to advertise them to visitors.
    |
    */

    'except' => [
        'boost.*',
        'storage.*',
    ],

];
