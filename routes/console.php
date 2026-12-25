<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('exchange-rates:fetch')->everyTwoHours(); // Every 2 hours, on the hour
Schedule::command('recurring-transactions:process')->hourlyAt(5)->withoutOverlapping(60); // Every hour, at 5 minutes past
Schedule::command('recurring-transactions:remind')->hourlyAt(10)->withoutOverlapping(60); // Every hour, at 10 minutes past
Schedule::command('summaries:send')->hourlyAt(15)->withoutOverlapping(60); // Every hour, at 15 minutes past
Schedule::command('files:prune')->dailyAt('20:30'); // Every day at 20:30, in the app's configured timezone
Schedule::command('notifications:prune')->dailyAt('21:30'); // Every day at 21:30, in the app's configured timezone
Schedule::command('users:prune')->dailyAt('22:30'); // Every day at 22:30, in the app's configured timezone
