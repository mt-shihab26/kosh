<?php

namespace Database\Seeders;

use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\DailyExchangeRate;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Decimal;
use Carbon\CarbonImmutable;
use Faker\Generator;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use IntlDateFormatter;

/**
 * The year so far of a software engineer in Dhaka: a salary, some freelance work in dollars, and
 * everyday spending that follows the working week, Ramadan and the two Eids.
 *
 * @phpstan-type TEvent array{account: string, type: TransactionType, amount: numeric-string, category: string|null, description: string|null, at: CarbonImmutable, isSaved: bool}
 */
class TransactionSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * The supermarkets, whose trips TransactionSplitSeeder splits between categories.
     */
    public const array SUPERMARKETS = ['Shwapno', 'Agora', 'Meena Bazar', 'Unimart'];

    private const string TIMEZONE = 'Asia/Dhaka';

    private const string WALLET = 'Wallet';

    private const string BANK = 'BRAC Bank Savings';

    private const string BKASH = 'bKash';

    private const string CARD = 'City Bank Credit Card';

    private const string PAYONEER = 'Payoneer';

    private const string CARD_LIMIT = '150000';

    private const string SANCHAYAPATRA_PRICE = '200000';

    /**
     * Kept here because fake() looks it up again on every call, which is slow thousands of times.
     */
    private Generator $faker;

    /**
     * The user's accounts, keyed by name.
     *
     * @var Collection<string, Account>
     */
    private Collection $accounts;

    /**
     * The ids of the user's categories, keyed by name.
     *
     * @var array<string, string>
     */
    private array $categoryIds;

    /**
     * What each account holds at the point the year has been built up to, keyed by name.
     *
     * @var array<string, numeric-string>
     */
    private array $balances;

    /**
     * What 1 USD was worth in taka on each day, keyed by date.
     *
     * @var array<string, numeric-string>
     */
    private array $dollarRates;

    /**
     * The months in which savings certificates were bought. Each pays profit every three months.
     *
     * @var list<int>
     */
    private array $sanchayapatraMonths;

    /**
     * The transactions waiting to be inserted together.
     *
     * @var list<array<string, mixed>>
     */
    private array $rows;

    /**
     * The incoming side of each transfer, keyed by the id of its outgoing side.
     *
     * @var array<string, string>
     */
    private array $incomingIds;

    private string $createdAt;

    /**
     * The month and day of the Islamic calendar, keyed by date.
     *
     * @var array<string, array{int, int}>
     */
    private array $hijriDates;

    /**
     * The name of each Eid, keyed by date.
     *
     * @var array<string, string>
     */
    private array $eids;

    /**
     * The days spent at the parents' home around the Eids, keyed by date.
     *
     * @var array<string, true>
     */
    private array $daysAway;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->faker = fake();
        $this->dollarRates = DailyExchangeRate::query()
            ->get()
            ->mapWithKeys(fn (DailyExchangeRate $day): array => [$day->date->toDateString() => $day->rates['BDT']])
            ->all();

        User::all()->each(fn (User $user) => $this->createYear($user));
    }

    /**
     * Create the user's transactions day by day, from January 1 to now, keeping track of what each
     * account holds so money is moved before it runs out.
     */
    private function createYear(User $user): void
    {
        $this->accounts = $user->accounts()->whereNull('archived_at')->get()->keyBy('name');
        $this->categoryIds = $user->categories()->whereNull('archived_at')->pluck('id', 'name')->all();

        if (! $this->accounts->has([self::WALLET, self::BANK, self::BKASH, self::CARD, self::PAYONEER]) || ! isset($this->categoryIds['Living'])) {
            return;
        }

        $this->balances = $this->accounts->map(fn (Account $account): string => $account->opening_balance)->all();
        $this->sanchayapatraMonths = [];
        $this->rows = [];
        $this->incomingIds = [];
        $this->createdAt = now()->toDateTimeString();

        $now = CarbonImmutable::now(self::TIMEZONE);
        $savedEvents = $this->savedEvents($user);

        $this->prepareCalendar($now);

        for ($day = $now->startOfYear(); $day->lte($now); $day = $day->addDay()) {
            $events = [...$savedEvents[$day->toDateString()] ?? [], ...$this->eventsOf($day)];
            usort($events, fn (array $first, array $second): int => $first['at'] <=> $second['at']);

            foreach ($events as $event) {
                if ($event['at']->lte($now)) {
                    $this->record($event);
                }
            }

            $this->settle($day, $now);
        }

        $this->insertRows();
    }

    /**
     * Get the transactions the recurring ones already created, as events keyed by date.
     *
     * @return array<string, list<TEvent>>
     */
    private function savedEvents(User $user): array
    {
        $accountNames = $this->accounts->pluck('name', 'id');

        return $user->transactions()
            ->oldest('occurred_at')
            ->get()
            ->map(fn (Transaction $transaction): array => [
                'account' => $accountNames[$transaction->account_id],
                'type' => $transaction->type,
                'amount' => $transaction->amount,
                'category' => null,
                'description' => $transaction->description,
                'at' => $transaction->occurred_at->toImmutable()->setTimezone(self::TIMEZONE),
                'isSaved' => true,
            ])
            ->groupBy(fn (array $event): string => $event['at']->toDateString())
            ->toArray();
    }

    /**
     * Get everything that happens on a day, except transfers and what recurring transactions create.
     *
     * @return list<TEvent>
     */
    private function eventsOf(CarbonImmutable $day): array
    {
        $isAway = $this->isAwayForEid($day) || $this->isOnTrip($day);

        return [
            ...$this->incomeOf($day),
            ...$this->occasionsOf($day),
            ...$this->isOnTrip($day) ? $this->tripOf($day) : [],
            ...$isAway ? [] : $this->everydayOf($day),
            ...$isAway ? [] : $this->mealsOf($day),
            ...$isAway ? [] : $this->bazaarOf($day),
            ...$this->monthlyOf($day),
        ];
    }

    /**
     * Get the bonuses, freelance payments, profit and other money coming in.
     *
     * @return list<TEvent>
     */
    private function incomeOf(CarbonImmutable $day): array
    {
        $events = [];
        $festival = $this->eidOn($day->addDays(10));

        if ($festival !== null) {
            $events[] = $this->income($day, self::BANK, 'Bonus', "{$festival} bonus", '75000');
        }

        if ($day->day === 7 && ! in_array($day->month, [4, 8], true)) {
            $project = $this->faker->randomElement(['Laravel API project', 'Dashboard for a client', 'Website maintenance', 'Payment integration']);

            $events[] = $this->income($day, self::PAYONEER, 'Business', $project, (string) ($this->faker->numberBetween(12, 36) * 25));
        }

        if ($day->day === 27) {
            foreach ($this->sanchayapatraMonths as $month) {
                if ($day->month > $month && ($day->month - $month) % 3 === 0) {
                    $events[] = $this->income($day, self::BANK, 'Returns', 'Sanchayapatra profit', '5250');
                }
            }
        }

        if (in_array($day->format('m-d'), ['06-30', '12-31'], true)) {
            $events[] = $this->income($day, self::BANK, 'Returns', 'Savings account interest', (string) $this->faker->numberBetween(1800, 3600));
        }

        if (in_array($day->day, [6, 21], true)) {
            $events[] = $this->income($day, self::BKASH, 'Other Income', 'bKash cashback', (string) $this->faker->numberBetween(20, 100));
        }

        return $events;
    }

    /**
     * Get the commute, rides and small things of an ordinary day.
     *
     * @return list<TEvent>
     */
    private function everydayOf(CarbonImmutable $day): array
    {
        $events = [];

        if ($this->isWorkday($day)) {
            foreach ([[8, 10, 'to office'], [18, 20, 'from office']] as [$from, $to, $direction]) {
                $events[] = match (true) {
                    $this->faker->boolean(20) => $this->expense($day, $from, $to, self::BKASH, 'Ride Sharing', "Pathao {$direction}", 130, 260, 5),
                    $this->faker->boolean(45) => $this->expense($day, $from, $to, self::WALLET, 'Bus & Metro', "Metro {$direction}", 40, 70, 10),
                    default => $this->expense($day, $from, $to, self::WALLET, 'Rickshaw & CNG', "Rickshaw {$direction}", 50, 120, 10),
                };
            }
        } elseif ($this->faker->boolean(55)) {
            $events[] = $this->expense($day, 11, 21, self::WALLET, 'Rickshaw & CNG', $this->faker->randomElement(['Rickshaw', 'CNG']), 60, 280, 10);
        }

        if ($this->faker->boolean(7)) {
            $events[] = $this->expense($day, 18, 22, self::BKASH, 'Medicine', $this->faker->randomElement(['Lazz Pharma', 'Napa and antacid', 'Tamanna Pharmacy']), 60, 850, 5);
        }

        if ($day->isFriday() && $this->faker->boolean(75)) {
            $events[] = $this->expense($day, 13, 14, self::WALLET, 'Sadaqah & Donations', 'Mosque donation after Jummah', 20, 200, 10);
        }

        return $events;
    }

    /**
     * Get the food bought ready to eat. In Ramadan there is iftar instead of lunch and daytime tea.
     *
     * @return list<TEvent>
     */
    private function mealsOf(CarbonImmutable $day): array
    {
        $events = [];
        $isRamadan = $this->isRamadan($day);
        $isWeekend = $day->isFriday() || $day->isSaturday();

        if ($isRamadan) {
            if ($this->faker->boolean(70)) {
                $events[] = $this->expense($day, 16, 18, self::WALLET, 'Snacks & Tea', $this->faker->randomElement(['Iftar items', 'Jilapi and piyaju for iftar', 'Fruits for iftar']), 120, 450, 10);
            }

            if ($isWeekend && $this->faker->boolean(35)) {
                $events[] = $this->expense($day, 18, 19, self::CARD, 'Restaurants', 'Iftar with friends', 900, 2600, 50);
            }

            return $events;
        }

        if ($this->isWorkday($day) && $this->faker->boolean(85)) {
            $events[] = $this->expense($day, 13, 15, $this->faker->boolean(75) ? self::WALLET : self::BKASH, 'Restaurants', $this->faker->randomElement(['Office lunch', 'Office lunch', 'Bhuna khichuri near office', 'Tehari near office']), 120, 280, 10);
        }

        if ($this->faker->boolean($this->isWorkday($day) ? 75 : 45)) {
            $events[] = $this->expense($day, 16, 18, self::WALLET, 'Snacks & Tea', $this->faker->randomElement(['Tea', 'Tea and singara', 'Fuchka', 'Coffee', 'Tea with colleagues']), 15, 110, 5);
        }

        if ($this->faker->boolean(13)) {
            $events[] = $this->expense($day, 20, 22, $this->faker->boolean(60) ? self::BKASH : self::CARD, 'Food Delivery', $this->faker->randomElement(['Foodpanda', 'Foodi', 'Pathao Food']), 250, 900, 1);
        }

        if ($isWeekend && $this->faker->boolean(35)) {
            $events[] = $this->expense($day, 19, 22, self::CARD, 'Restaurants', $this->faker->randomElement(['Kacchi Bhai', "Sultan's Dine", 'Star Kabab', 'Pizza Hut', 'Dinner in Dhanmondi']), 700, 2400, 10);
        }

        if ($isWeekend && $this->faker->boolean(12)) {
            [$outing, $min, $max] = $this->faker->randomElement([['Star Cineplex', 800, 1600], ['Hatirjheel boat ride', 100, 300], ['Book fair', 300, 900], ['Badminton court', 200, 400]]);

            $events[] = $this->expense($day, 15, 18, self::BKASH, 'Outings', $outing, $min, $max, 10);
        }

        return $events;
    }

    /**
     * Get the food bought to cook at home: the big bazaar on Fridays, small top-ups on other days, and the
     * supermarket three times a month.
     *
     * @return list<TEvent>
     */
    private function bazaarOf(CarbonImmutable $day): array
    {
        $events = [];

        if ($day->isFriday()) {
            $events[] = $this->expense($day, 8, 11, self::WALLET, 'Fish & Meat', $this->faker->randomElement(['Rui fish and chicken', 'Beef and chicken', 'Ilish', 'Chicken and prawns', 'Beef from the bazaar']), 750, 1900, 10);
            $events[] = $this->expense($day, 8, 11, self::WALLET, 'Vegetables & Fruits', 'Vegetables for the week', 300, 650, 10);
        } elseif ($this->faker->boolean(25)) {
            $events[] = $this->expense($day, 18, 21, self::WALLET, 'Vegetables & Fruits', $this->faker->randomElement(['Bananas and apples', 'Vegetables', $day->month >= 5 && $day->month <= 7 ? 'Mangoes and lychees' : 'Oranges and guava']), 100, 380, 10);
        }

        if ($this->faker->boolean(28)) {
            $events[] = $this->expense($day, 18, 21, self::WALLET, 'Dairy & Eggs', $this->faker->randomElement(['A dozen eggs', 'Milk', 'Milk and eggs', 'Yogurt']), 90, 260, 5);
        }

        if ($day->day === 2) {
            $events[] = $this->expense($day, 18, 21, self::BKASH, 'Staples', 'Rice, dal, oil and spices', 2800, 4200, 10);
        }

        if (in_array($day->day, [5, 14, 23], true)) {
            $events[] = $this->expense($day, 17, 21, self::CARD, 'Groceries', $this->faker->randomElement(self::SUPERMARKETS), 1400, 3600, 1);
        }

        return $events;
    }

    /**
     * Get what comes up once or twice a month, and the larger purchases on fixed days of the year.
     *
     * @return list<TEvent>
     */
    private function monthlyOf(CarbonImmutable $day): array
    {
        $events = [];

        if (in_array($day->day, [4, 19], true)) {
            $events[] = $this->expense($day, 9, 22, self::BKASH, 'Mobile Recharge', $this->faker->randomElement(['Grameenphone recharge', 'Grameenphone data pack']), 200, 500, 1);
        }

        if ($day->day === 11) {
            $events[] = $this->expense($day, 17, 20, self::WALLET, 'Personal Care', 'Haircut', 200, 350, 50);
        }

        if ($day->day === 16) {
            $events[] = $this->expense($day, 17, 20, self::BKASH, 'Personal Care', 'Shampoo, soap and toothpaste', 450, 950, 5);
        }

        if ($day->isSaturday() && $day->day >= 8 && $day->day <= 14 && $this->faker->boolean(50)) {
            $events[] = $this->expense($day, 15, 20, self::CARD, 'Clothing', $this->faker->randomElement(['Yellow', 'Sailor', 'Bata', 'Apex shoes', 'Ecstasy']), 1200, 4200, 10);
        }

        if ($day->day === 20 && $day->month % 2 === 1) {
            $events[] = $this->expense($day, 12, 22, self::BKASH, 'Books & Supplies', 'Books from Rokomari', 450, 1400, 5);
        }

        $purchase = match ($day->format('m-d')) {
            '01-22' => [self::CARD, 'Home', 'Room heater', 3200],
            '02-08' => [self::CARD, 'Electronics', 'Mechanical keyboard from Star Tech', 8500],
            '02-09', '07-09', '10-10' => [self::BKASH, 'Doctor & Tests', 'Doctor visit', 1200],
            '04-05' => [self::CARD, 'Home', 'Ceiling fan', 4350],
            '05-09' => [self::BKASH, 'Gifts', "Ammu's birthday present", 3500],
            '06-13' => [self::CARD, 'Electronics', 'New phone', 42000],
            '07-10' => [self::BKASH, 'Doctor & Tests', 'Blood tests at Popular Diagnostic', 3850],
            '08-22' => [self::BKASH, 'Gifts', "Friend's birthday present", 1500],
            '09-12' => [self::CARD, 'Electronics', 'Headphones from Ryans', 6900],
            '11-24' => [self::BANK, 'Taxes & Fees', 'Income tax with return', 18500],
            '11-28' => [self::CARD, 'Electronics', 'Monitor from Star Tech', 24500],
            '12-05' => [self::CARD, 'Clothing', 'Winter jacket', 3800],
            '12-30' => [self::BANK, 'Taxes & Fees', 'Excise duty on savings account', 3000],
            default => null,
        };

        if ($purchase !== null) {
            [$account, $category, $description, $amount] = $purchase;

            $events[] = $this->expense($day, 12, 19, $account, $category, $description, $amount, $amount);
        }

        return $events;
    }

    /**
     * Get the spending on Ramadan, the two Eids, Pohela Boishakh and weddings.
     *
     * @return list<TEvent>
     */
    private function occasionsOf(CarbonImmutable $day): array
    {
        $events = [];
        [$month, $dayOfMonth] = $this->hijriDates[$day->toDateString()];

        if ($month === 9 && in_array($dayOfMonth, [14, 18, 23], true)) {
            $events[] = $this->expense($day, 19, 22, self::CARD, 'Eid', $this->faker->randomElement(['Panjabi from Aarong', 'Eid clothes for the family', 'Eid shoes from Bata', 'Saree for Ammu']), 3500, 9000, 50);
        }

        if ($month === 9 && $dayOfMonth === 21) {
            $events[] = $this->expense($day, 12, 19, self::BANK, 'Zakat', 'Zakat', 24000, 24000);
        }

        if ($this->eidOn($day->addDays(8)) !== null) {
            $events[] = $this->expense($day, 9, 12, self::BKASH, 'Intercity', 'Train tickets home for Eid', 1400, 2200, 10);
        }

        if ($this->eidOn($day->addDays(4)) === 'Eid ul-Adha') {
            $events[] = $this->expense($day, 10, 18, self::BANK, 'Eid', 'Share of the Qurbani cow', 26000, 32000, 500);
        }

        $eid = $this->eidOn($day);

        if ($eid !== null) {
            foreach (['Salami for cousins', 'Salami for nephews and nieces', 'Eid sweets'] as $description) {
                $events[] = $this->expense($day, 9, 14, self::WALLET, 'Eid', $description, 500, 1800, 100);
            }

            if ($eid === 'Eid ul-Adha') {
                $events[] = $this->expense($day, 12, 15, self::WALLET, 'Eid', 'Butcher for Qurbani', 2500, 3500, 100);
            }
        }

        if ($day->format('m-d') === '04-14') {
            $events[] = $this->expense($day, 9, 12, self::CARD, 'Restaurants', 'Panta ilish on Pohela Boishakh', 1800, 2600, 50);
            $events[] = $this->expense($day, 16, 19, self::WALLET, 'Outings', 'Boishakhi mela', 300, 800, 10);
        }

        if (in_array($day->format('m-d'), ['01-16', '02-06', '12-11'], true)) {
            $events[] = $this->expense($day, 12, 19, self::WALLET, 'Weddings', $this->faker->randomElement(['Wedding gift for a colleague', 'Wedding gift for a cousin']), 2000, 5000, 500);
        }

        return $events;
    }

    /**
     * Get the spending of a day in Cox's Bazar.
     *
     * @return list<TEvent>
     */
    private function tripOf(CarbonImmutable $day): array
    {
        $events = [
            $this->expense($day, 9, 11, self::WALLET, 'Travel', "Breakfast in Cox's Bazar", 200, 450, 10),
            $this->expense($day, 13, 15, self::BKASH, 'Travel', "Seafood lunch in Cox's Bazar", 700, 1600, 10),
            $this->expense($day, 15, 18, self::WALLET, 'Travel', $this->faker->randomElement(["Beach bike in Cox's Bazar", "Jeep to Himchhari from Cox's Bazar", "Auto-rickshaw in Cox's Bazar"]), 150, 900, 10),
            $this->expense($day, 19, 22, self::CARD, 'Travel', "Dinner in Cox's Bazar", 900, 2200, 10),
        ];

        if (! $this->isOnTrip($day->subDay())) {
            $events[] = $this->expense($day, 12, 13, self::CARD, 'Travel', "Flights to Cox's Bazar", 11800, 11800);
        }

        if (! $this->isOnTrip($day->addDay())) {
            $events[] = $this->expense($day, 11, 12, self::CARD, 'Travel', "Hotel in Cox's Bazar", 13500, 13500);
        }

        return $events;
    }

    /**
     * Move money at the end of the day: withdraw the freelance pay on the 10th, pay off the credit card on
     * the 18th, and put spare savings into a savings certificate on the 26th.
     */
    private function settle(CarbonImmutable $day, CarbonImmutable $now): void
    {
        $at = $day->setTime(22, 30);

        if ($at->gt($now)) {
            return;
        }

        if ($day->day === 10) {
            $dollars = bcmul(bcdiv(bcsub($this->balances[self::PAYONEER], '80', 2), '50', 0), '50', 2);

            if (bccomp($dollars, '100', 2) >= 0) {
                $marketRate = $this->dollarRates[$day->toDateString()] ?? '122';
                $received = Decimal::multiply($dollars, bcmul($marketRate, '0.98', 4));

                $this->transfer(self::PAYONEER, self::BANK, $dollars, $received, $at);
            }
        }

        if ($day->day === 18 && bccomp($this->balances[self::CARD], '0', 2) === -1) {
            $owed = bcmul($this->balances[self::CARD], '-1', 2);

            if (bccomp($this->balances[self::BANK], $owed, 2) >= 0) {
                $this->transfer(self::BANK, self::CARD, $owed, $owed, $at);
            }
        }

        if ($day->day === 26 && bccomp($this->balances[self::BANK], bcmul(self::SANCHAYAPATRA_PRICE, '2'), 2) >= 0) {
            $this->record($this->event($at, self::BANK, TransactionType::Expense, 'Investments', 'Sanchayapatra', self::SANCHAYAPATRA_PRICE));
            $this->sanchayapatraMonths[] = $day->month;
        }
    }

    /**
     * Keep an event for inserting and update its account's balance, after making sure the account can
     * pay for it. One it can't pay for is left out, unless it is already saved.
     *
     * @param  TEvent  $event
     */
    private function record(array $event): void
    {
        $isExpense = $event['type'] === TransactionType::Expense;

        if ($isExpense && ! $this->canPay($event) && ! $event['isSaved']) {
            return;
        }

        $this->balances[$event['account']] = $isExpense
            ? bcsub($this->balances[$event['account']], $event['amount'], 2)
            : bcadd($this->balances[$event['account']], $event['amount'], 2);

        if ($event['isSaved']) {
            return;
        }

        $this->addRow(
            $this->accounts[$event['account']],
            $event['type'],
            $event['amount'],
            $event['at'],
            $event['description'],
            $this->categoryIds[$event['category']],
        );
    }

    /**
     * Determine if the event's account can pay for it, topping up the wallet from an ATM and bKash from the
     * bank when they are short.
     *
     * @param  TEvent  $event
     */
    private function canPay(array $event): bool
    {
        $balance = $this->balances[$event['account']];

        if ($event['account'] === self::CARD) {
            return bccomp(bcadd($balance, self::CARD_LIMIT, 2), $event['amount'], 2) >= 0;
        }

        if (bccomp($balance, $event['amount'], 2) >= 0) {
            return true;
        }

        if (! in_array($event['account'], [self::WALLET, self::BKASH], true)) {
            return false;
        }

        $smallest = $event['account'] === self::WALLET ? 5000 : 3000;
        $short = (float) bcsub($event['amount'], $balance, 2);
        $topUp = (string) max($smallest, (int) ceil($short / 1000) * 1000 + 1000);

        if (bccomp($this->balances[self::BANK], $topUp, 2) === -1) {
            return false;
        }

        $this->transfer(self::BANK, $event['account'], $topUp, $topUp, $event['at']->subMinutes(10));

        return true;
    }

    /**
     * Create the two sides of a transfer, an expense on one account and an income on the other, each
     * pointing at the other. Between currencies both sides get the rate the two amounts give.
     *
     * @param  numeric-string  $amount
     * @param  numeric-string  $receivedAmount
     */
    private function transfer(string $fromName, string $toName, string $amount, string $receivedAmount, CarbonImmutable $at): void
    {
        $from = $this->accounts[$fromName];
        $to = $this->accounts[$toName];

        $exchangeRate = $from->currency === $to->currency ? null : Decimal::rate($receivedAmount, $amount);
        $description = match ($toName) {
            self::WALLET => 'ATM withdrawal',
            self::BKASH => 'Add money to bKash',
            self::CARD => 'Credit card payment',
            default => "Transfer from {$fromName} to {$toName}",
        };

        $outgoingId = $this->addRow($from, TransactionType::Expense, $amount, $at, $description, exchangeRate: $exchangeRate);
        $incomingId = $this->addRow($to, TransactionType::Income, $receivedAmount, $at, $description, transactionId: $outgoingId, exchangeRate: $exchangeRate);

        $this->incomingIds[$outgoingId] = $incomingId;

        $this->balances[$fromName] = bcsub($this->balances[$fromName], $amount, 2);
        $this->balances[$toName] = bcadd($this->balances[$toName], $receivedAmount, 2);
    }

    /**
     * Keep a transaction for inserting, with the values as the database stores them, and get its id.
     *
     * @param  numeric-string  $amount
     * @param  numeric-string|null  $exchangeRate
     */
    private function addRow(Account $account, TransactionType $type, string $amount, CarbonImmutable $at, ?string $description, ?string $categoryId = null, ?string $transactionId = null, ?string $exchangeRate = null): string
    {
        $id = (string) Str::uuid7();

        $this->rows[] = [
            'id' => $id,
            'user_id' => $account->user_id,
            'account_id' => $account->id,
            'category_id' => $categoryId,
            'transaction_id' => $transactionId,
            'type' => $type->value,
            'amount' => $amount,
            'exchange_rate' => $exchangeRate,
            'occurred_at' => $at->utc()->toDateTimeString(),
            'description' => $description,
            'created_at' => $this->createdAt,
            'updated_at' => $this->createdAt,
        ];

        return $id;
    }

    /**
     * Insert the kept transactions many at a time, then point the outgoing side of each transfer at the
     * incoming one, which has to exist first.
     */
    private function insertRows(): void
    {
        foreach (array_chunk($this->rows, 500) as $chunk) {
            Transaction::query()->insert($chunk);
        }

        foreach ($this->incomingIds as $outgoingId => $incomingId) {
            Transaction::query()->toBase()->where('id', $outgoingId)->update(['transaction_id' => $incomingId]);
        }
    }

    /**
     * Get an expense at a random time between two hours, with an amount between two others in the given steps.
     *
     * @return TEvent
     */
    private function expense(CarbonImmutable $day, int $fromHour, int $toHour, string $account, string $category, string $description, int $min, int $max, int $step = 1): array
    {
        $at = $day->setTime($this->faker->numberBetween($fromHour, $toHour - 1), $this->faker->numberBetween(0, 59));
        $amount = $this->faker->numberBetween(intdiv($min, $step), intdiv($max, $step)) * $step;

        return $this->event($at, $account, TransactionType::Expense, $category, $description, (string) $amount);
    }

    /**
     * Get an income in the middle of the day.
     *
     * @param  numeric-string  $amount
     * @return TEvent
     */
    private function income(CarbonImmutable $day, string $account, string $category, string $description, string $amount): array
    {
        return $this->event($day->setTime(11, $this->faker->numberBetween(0, 59)), $account, TransactionType::Income, $category, $description, $amount);
    }

    /**
     * Get an event that is not saved yet.
     *
     * @param  numeric-string  $amount
     * @return TEvent
     */
    private function event(CarbonImmutable $at, string $account, TransactionType $type, string $category, string $description, string $amount): array
    {
        return [
            'account' => $account,
            'type' => $type,
            'amount' => $amount,
            'category' => $category,
            'description' => $description,
            'at' => $at,
            'isSaved' => false,
        ];
    }

    /**
     * Determine if the user goes to the office on the day. The weekend is Friday and Saturday.
     */
    private function isWorkday(CarbonImmutable $day): bool
    {
        return ! $day->isFriday()
            && ! $day->isSaturday()
            && ! in_array($day->format('m-d'), ['02-21', '03-26', '04-14', '05-01', '12-16'], true);
    }

    /**
     * Determine if the user is at their parents' home, from two days before an Eid to three days after it.
     */
    private function isAwayForEid(CarbonImmutable $day): bool
    {
        return isset($this->daysAway[$day->toDateString()]);
    }

    /**
     * Determine if the day is in the trip to Cox's Bazar, from the second Thursday of October to Sunday.
     */
    private function isOnTrip(CarbonImmutable $day): bool
    {
        if ($day->month !== 10) {
            return false;
        }

        $start = $day->setDate($day->year, 10, 1)->nthOfMonth(2, CarbonImmutable::THURSDAY);

        return $day->betweenIncluded($start, $start->addDays(3));
    }

    /**
     * Determine if the day is in Ramadan.
     */
    private function isRamadan(CarbonImmutable $day): bool
    {
        return $this->hijriDates[$day->toDateString()][0] === 9;
    }

    /**
     * Get the name of the Eid that falls on the day, if one does.
     */
    private function eidOn(CarbonImmutable $day): ?string
    {
        return $this->eids[$day->toDateString()] ?? null;
    }

    /**
     * Work out the Islamic dates of the year once, along with the Eids and the days away for them, since
     * every day asks for them several times.
     *
     * Bangladesh is usually a day behind the Saudi calendar that PHP has, so for example Eid ul-Fitr of
     * 2026 is on March 21 instead of March 20. Two weeks of the next year are included, for the Eids to
     * prepare for.
     */
    private function prepareCalendar(CarbonImmutable $now): void
    {
        $formatter = new IntlDateFormatter('en@calendar=islamic-umalqura', IntlDateFormatter::NONE, IntlDateFormatter::NONE, self::TIMEZONE, IntlDateFormatter::TRADITIONAL, 'M-d');

        $this->hijriDates = [];
        $this->eids = [];
        $this->daysAway = [];

        $lastDay = $now->endOfYear()->addDays(14);

        for ($day = $now->startOfYear(); $day->lte($lastDay); $day = $day->addDay()) {
            [$month, $dayOfMonth] = array_map(intval(...), explode('-', (string) $formatter->format($day->subDay()->setTime(12, 0))));

            $this->hijriDates[$day->toDateString()] = [$month, $dayOfMonth];

            $eid = match ([$month, $dayOfMonth]) {
                [10, 1] => 'Eid ul-Fitr',
                [12, 10] => 'Eid ul-Adha',
                default => null,
            };

            if ($eid !== null) {
                $this->eids[$day->toDateString()] = $eid;

                foreach (range(-2, 3) as $days) {
                    $this->daysAway[$day->addDays($days)->toDateString()] = true;
                }
            }
        }
    }
}
