<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('exchange-rates:fetch')->dailyAt('18:00')->timezone('UTC');
Schedule::command('files:prune')->daily();
Schedule::command('notifications:prune')->daily();
Schedule::command('recurring-transactions:process')->hourly();
Schedule::command('users:prune')->daily();
