<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Foundation\DevCommands;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureSearch();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        DevCommands::inline();

        if (app()->isLocal()) {
            ServeCommand::$passthroughVariables[] = 'STATIC_PHP_PREFIX';
        }

        Date::use(CarbonImmutable::class);

        Inertia::disableSsr(fn (): bool => Vite::isRunningHot());

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => ! app()->environment(['local', 'testing'])
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Add whereContains and orWhereContains, which match a column that contains the search text.
     *
     * Unlike whereLike with "%{$search}%", a % or _ in the search matches itself rather than any
     * text, and the match ignores case on every database. The escape character is ! rather than a
     * backslash, which MySQL would read as an escape inside the string literal.
     */
    protected function configureSearch(): void
    {
        QueryBuilder::macro('whereContains', function (string $column, string $search, string $boolean = 'and'): QueryBuilder {
            /** @var QueryBuilder $this */
            $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search));

            return $this->whereRaw('lower('.$this->getGrammar()->wrap($column).") like ? escape '!'", ["%{$escaped}%"], $boolean);
        });

        QueryBuilder::macro('orWhereContains', function (string $column, string $search): QueryBuilder {
            /** @var QueryBuilder $this */
            return $this->whereContains($column, $search, 'or');
        });
    }
}
