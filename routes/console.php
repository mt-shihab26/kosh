<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('exchange-rates:fetch')->everySixHours()->timezone('UTC');
Schedule::command('files:prune')->daily();
Schedule::command('notifications:prune')->daily();
Schedule::command('recurring-transactions:process')->hourly();
Schedule::command('users:prune')->daily();
