<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Storage
    |--------------------------------------------------------------------------
    |
    | How much space all of a user's files can take up together, in megabytes,
    | the ones in the trash included. Lowering a limit never deletes files, it
    | only stops new ones.
    |
    */

    'storage_per_user_mb' => 1024,

    /*
    |--------------------------------------------------------------------------
    | Attachments
    |--------------------------------------------------------------------------
    |
    | How many files a transaction can have, counting both sides of a transfer
    | together, and how big each can be, in megabytes. PHP and the web server
    | have upload limits of their own, which have to be at least as high.
    |
    */

    'attachment_count_per_transaction' => 10,

    'attachment_size_mb' => 20,

    /*
    |--------------------------------------------------------------------------
    | Imports
    |--------------------------------------------------------------------------
    |
    | How often a user can import a CSV file, and how often they can upload one
    | to read its columns or preview it.
    |
    */

    'imports_per_hour' => 10,

    'import_previews_per_minute' => 30,

];
